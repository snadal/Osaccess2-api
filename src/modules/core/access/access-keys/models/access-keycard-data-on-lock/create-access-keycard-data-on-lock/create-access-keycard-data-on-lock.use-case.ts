import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { OmnilockCreateCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-create-card/omnilock-create-card.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateAccessKeycardDataOnLockDto } from './create-access-keycard-data-on-lock.dto';

/*
  AccessKeycard Data On Lock creation flow (step-by-step):
  1) Validate input and tenant context.
  2) Load accessCredential (with accessPolicy) and resolve owner user.
  3) Load the lock slot (with lock) and validate externalId.
  4) Retrieve Omnilock accessCredentials with doLogin true.
  5) Create card on Omnilock (card add) using accessCredential date range.
  6) Return Omnilock response payload.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateAccessKeycardDataOnLockUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockCreateCardUseCase: OmnilockCreateCardUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createAccessKeycardDataOnLockDto: CreateAccessKeycardDataOnLockDto,
  ): Promise<any> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId, cardNumber } =
      createAccessKeycardDataOnLockDto;

    // INPUT VALIDATION

    if (!accessCredentialId || !lockSlotId || !cardNumber) {
      throw new BadRequestException(
        'access-credentialId, lockSlotId and cardNumber are required.',
      );
    }

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // ACCESS_CREDENTIAL VALIDATION

    let accessCredential: AccessCredential;
    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ],
        });
      accessCredential = accessCredentialResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateAccessKeycardDataOnLockUseCase',
        'Error getting access-credential',
        error,
      );
    }

    if (!accessCredential) {
      throw new NotFoundException('AccessCredential not found.');
    }

    // OWNER USER VALIDATION (used for cardName format)

    const ownerId = accessCredential.accessPolicy?.ownerId;
    if (!ownerId) {
      throw new BadRequestException('AccessCredential ownerId is required.');
    }

    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'CreateAccessKeycardDataOnLockUseCase',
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
        'CreateAccessKeycardDataOnLockUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot || !lockSlot.isActive || !lockSlot.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to create a access-keycard.',
      );
    }

    // SEND CARD ADD TO OMNILOCK

    const externalId = lockSlot.lock.externalId;
    const startDate = accessCredential.validFrom?.getTime?.();
    const endDate = accessCredential.validTo?.getTime?.();

    if (!startDate || !endDate) {
      throw new BadRequestException(
        'Start date and end date are required to create a access-keycard data on lock.',
      );
    }

    this.logger.debug(
      'CreateAccessKeycardDataOnLockUseCase',
      `Creating card on Omnilock with lock ID: ${externalId}, card UID: ${cardNumber}`,
    );

    try {
      const cardAddResponse = await this.omnilockCreateCardUseCase.execute({
        lockId: parseInt(externalId, 10),
        cardNumber: parseInt(cardNumber, 10),
        cardName: `${tenant.subdomain}-user-${ownerUser.id}`,
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        type: 2,
      });

      this.logger.debug(
        'CreateAccessKeycardDataOnLockUseCase',
        `Omnilock card add result: ${JSON.stringify(cardAddResponse.data)}`,
      );

      return {
        data: cardAddResponse.data,
      };
    } catch (error) {
      this.logger.error(
        'CreateAccessKeycardDataOnLockUseCase',
        'Error sending card add to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create access-keycard data on lock. Error: ${JSON.stringify(error.message)}`,
      );
    }
  }
}
