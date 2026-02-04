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
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import {
  Method,
  METHOD_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { PostOmnilockCardAddUseCase } from 'src/modules/integrations/omnilock/card/commands/post-omnilock-card-add/post-omnilock-card-add.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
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
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postOmnilockCardAddUseCase: PostOmnilockCardAddUseCase,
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
      const omnilockCredentialsResponse =
        await this.getOmnilockCredentialsUseCase.execute({
          doLogin: true,
        });
      masterOmnilockCredentials = omnilockCredentialsResponse.data;
    } catch (error) {
      this.logger.error(
        'CreateKeycardDataOnLockUseCase',
        'Error getting Omnilock credentials',
        error,
      );
    }

    if (
      !masterOmnilockCredentials?.clientId ||
      !masterOmnilockCredentials?.access_token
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
      const cardAddResponse = await this.postOmnilockCardAddUseCase.execute({
        clientId: masterOmnilockCredentials.clientId,
        token: masterOmnilockCredentials.access_token,
        lockId: externalId.toString(),
        cardNumber,
        cardName: `${tenant.name}-user-${ownerUser.id}`,
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        type: '2',
      });

      if (cardAddResponse?.data?.errcode) {
        throw new BadRequestException(
          cardAddResponse.data?.errmsg || 'Error adding Omnilock card.',
        );
      }
      if (cardAddResponse?.data?.error) {
        throw new BadRequestException(
          cardAddResponse.data?.error?.message || 'Error adding Omnilock card.',
        );
      }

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
