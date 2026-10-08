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
import { reduceStoredUidTo4Decimal } from 'src/modules/core/access/access-keys/shared/reduce-uid-to-4.util';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { OmnilockCreateCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-create-card/omnilock-create-card.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { toExternalServiceValidityEpochs } from 'src/shared/common/utils/tenant-timezone.util';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { CreateKeycardOnlineDto } from './create-keycard-online.dto';

/*
  Keycard Online creation flow (step-by-step):
  1) Validate input and tenant context.
  2) Load accessCredential (with accessPolicy) and resolve owner user.
  3) Load the lock slot (with lock) and validate externalId.
  4) Retrieve Omnilock accessCredentials with doLogin true.
  5) Create card on Omnilock (card add) using accessCredential date range.
  6) Return Omnilock response payload.
*/
@Injectable({ scope: Scope.REQUEST })
export class CreateKeycardOnlineUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockCreateCardUseCase: OmnilockCreateCardUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(createKeycardOnlineDto: CreateKeycardOnlineDto): Promise<any> {
    // INPUT DESTRUCTURING

    const { accessCredentialId, lockSlotId, cardNumber } =
      createKeycardOnlineDto;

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
        'CreateKeycardOnlineUseCase',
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
        'CreateKeycardOnlineUseCase',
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
        'CreateKeycardOnlineUseCase',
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

    // SEND CARD ADD TO OMNILOCK

    const externalId = lockSlot.lock.externalId;
    const validity = toExternalServiceValidityEpochs(
      accessCredential.validFrom,
      accessCredential.validTo,
      tenant.timeZone,
    );

    if (!validity) {
      throw new BadRequestException(
        'Start date and end date are required to create a keycard online.',
      );
    }

    const { startDate, endDate } = validity;

    let omnilockCardNumber: number;
    try {
      omnilockCardNumber = reduceStoredUidTo4Decimal(cardNumber);
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      throw new BadRequestException(
        `cardNumber is not a valid card UID. ${detail}`.trim(),
      );
    }

    this.logger.debug(
      'CreateKeycardOnlineUseCase',
      `Creating card on Omnilock with lock ID: ${externalId}, card UID: ${cardNumber}, cardNumber: ${omnilockCardNumber}`,
    );

    try {
      const cardAddResponse = await this.omnilockCreateCardUseCase.execute({
        lockId: parseInt(externalId, 10),
        cardNumber: omnilockCardNumber,
        cardName: `${tenant.subdomain}-user-${ownerUser.id}`,
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        type: 2,
      });

      this.logger.debug(
        'CreateKeycardOnlineUseCase',
        `Omnilock card add result: ${JSON.stringify(cardAddResponse.data)}`,
      );

      return {
        data: cardAddResponse.data,
      };
    } catch (error) {
      this.logger.error(
        'CreateKeycardOnlineUseCase',
        'Error sending card add to Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to create keycard online. Error: ${JSON.stringify(error.message)}`,
      );
    }
  }
}
