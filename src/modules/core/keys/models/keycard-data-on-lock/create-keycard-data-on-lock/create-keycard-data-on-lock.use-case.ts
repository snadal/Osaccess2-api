import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import {
  Method,
  METHOD_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { OmnilockCreateCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-create-card/omnilock-create-card.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateKeycardDataOnLockDto } from './create-keycard-data-on-lock.dto';

/*
  Keycard Data On Lock creation flow (step-by-step):
  1) Validate input and tenant context.
  2) Load method (with permission) and resolve owner user.
  3) Load the lock slot (with lock) and validate externalId.
  4) Retrieve Omnilock credentials with doLogin true.
  5) Create card on Omnilock (card add) using method date range.
  6) Return Omnilock response payload.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateKeycardDataOnLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockCreateCardUseCase: OmnilockCreateCardUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createKeycardDataOnLockDto: CreateKeycardDataOnLockDto,
  ): Promise<any> {
    // INPUT DESTRUCTURING

    const { methodId, lockSlotId, cardNumber } = createKeycardDataOnLockDto;

    // INPUT VALIDATION

    if (!methodId || !lockSlotId || !cardNumber) {
      throw new BadRequestException(
        'methodId, lockSlotId and cardNumber are required.',
      );
    }

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // METHOD VALIDATION

    let method: Method;
    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      method = methodResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error getting method',
        error,
      );
    }

    if (!method) {
      throw new NotFoundException('Method not found.');
    }

    // OWNER USER VALIDATION (used for cardName format)

    const ownerId = method.permission?.ownerId;
    if (!ownerId) {
      throw new BadRequestException('Method ownerId is required.');
    }

    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error getting owner user',
        error,
      );
    }

    if (!ownerUser) {
      throw new NotFoundException('Owner user not found.');
    }

    // LOCK SLOT VALIDATION

    let lockSlot: LockSlot = null;

    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to create a keycard.',
      );
    }

    // VALIDATE OMNILOCK CREDENTIALS

    let masterOmnilockCredentials: any;

    try {
      const { data } = await this.omnilockGetCredentialsUseCase.execute({
        doLogin: true, // Ahora es innesesario, si se manda key send sin clientId y token, automaticamente usa el master credentials.
      });
      masterOmnilockCredentials = data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error getting Omnilock credentials',
        error,
      );
    }

    if (
      !masterOmnilockCredentials?.omnilockClientId ||
      !masterOmnilockCredentials?.omnilockMasterAccessToken
    ) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock credentials for card add.',
      );
    }

    // SEND CARD ADD TO OMNILOCK

    const externalId = lockSlot.lock.externalId;
    const startDate = method.validFrom?.getTime?.();
    const endDate = method.validTo?.getTime?.();

    if (!startDate || !endDate) {
      throw new BadRequestException(
        'Start date and end date are required to create a keycard data on lock.',
      );
    }

    try {
      const cardAddResponse = await this.omnilockCreateCardUseCase.execute({
        clientId: masterOmnilockCredentials.omnilockClientId,
        token: masterOmnilockCredentials.omnilockMasterAccessToken,
        lockId: externalId.toString(),
        cardNumber,
        cardName: `${tenant.subdomain}-user-${ownerUser.id}`,
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        type: '2',
      });

      return {
        data: cardAddResponse.data,
      };
    } catch (error) {
      const errorMessage = error || 'Unknown error';
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error sending card add to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create keycard data on lock. Error: ${errorMessage}`,
      );
    }
  }
}
