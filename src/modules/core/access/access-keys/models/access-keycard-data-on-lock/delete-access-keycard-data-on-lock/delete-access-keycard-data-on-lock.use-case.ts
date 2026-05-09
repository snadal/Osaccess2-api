import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { OmnilockDeleteCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-delete-card/omnilock-delete-card.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../../entities/access-key.entity';
import { DeleteAccessKeycardDataOnLockDto } from './delete-access-keycard-data-on-lock.dto';

/*
  AccessKeycard Data On Lock deletion flow (step-by-step):
  1) Validate input and load accessKey.
  2) Resolve lock externalId and card number.
  3) Retrieve Omnilock accessCredentials with doLogin true.
  4) Call Omnilock card delete.
  5) Soft delete the local accessKey record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessKeycardDataOnLockUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockDeleteCardUseCase: OmnilockDeleteCardUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteAccessKeycardDataOnLockDto: DeleteAccessKeycardDataOnLockDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessKeycardDataOnLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // FIND EXISTING ACCESS_KEY

    const key = await RepositoryUtils.getEntityByFieldName<AccessKey>({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!key) {
      throw new NotFoundException('AccessKey not found.');
    }

    // LOCK SLOT VALIDATION

    let lockSlot: LockSlot = null;

    try {
      const lockSlotResponse = await this.getLockSlotUseCase.execute({
        id: key.lockSlotId,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = lockSlotResponse.data;
    } catch (error) {
      this.logger.error(
        'DeleteAccessKeycardDataOnLockUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot?.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to delete a access-keycard.',
      );
    }

    // VALIDATE OMNILOCK ACCESS_CREDENTIALS

    let masterOmnilockAccessCredentials: any;
    try {
      const omnilockAccessCredentialsResponse =
        await this.omnilockGetCredentialsUseCase.execute({
          doLogin: true,
        });
      masterOmnilockAccessCredentials = omnilockAccessCredentialsResponse.data;
    } catch (error) {
      this.logger.error(
        'DeleteAccessKeycardDataOnLockUseCase',
        'Error getting Omnilock access-credentials',
        error,
      );
    }

    if (
      !masterOmnilockAccessCredentials?.omnilockClientId ||
      !masterOmnilockAccessCredentials?.omnilockMasterAccessToken
    ) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock access-credentials for card delete.',
      );
    }

    // DELETE CARD IN OMNILOCK

    const lockExternalId = lockSlot.lock.externalId;
    const cardId = parseInt(key.externalId, 10);

    this.logger.debug(
      'DeleteAccessKeycardDataOnLockUseCase',
      `Deleting access-keycard data on lock with id ${id} in Omnilock with lockId ${lockExternalId} and cardId ${cardId}`,
    );

    try {
      await this.omnilockDeleteCardUseCase.execute({
        clientId: masterOmnilockAccessCredentials.omnilockClientId,
        token: masterOmnilockAccessCredentials.omnilockMasterAccessToken,
        ID: parseInt(lockExternalId, 10), // External ID of the lock.
        card: cardId, // External ID of the card.
        type: 2, // 2 for Gateway Card.
      });

      this.logger.debug(
        'DeleteAccessKeycardDataOnLockUseCase',
        `AccessKeycard data on lock with id ${id} deleted successfully in Omnilock with lockId ${lockExternalId} and cardId ${cardId}`,
      );
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      const isInvalidCardId = errorMessage
        .toLowerCase()
        .includes('invalid cardid');

      if (isInvalidCardId) {
        // Card no longer exists or has been overwritten for this user; treat as successful delete.
        this.logger.debug(
          'DeleteAccessKeycardDataOnLockUseCase',
          `AccessKeycard data on lock with id ${id} is already invalid/absent in Omnilock (invalid cardId). Treating as deleted.`,
        );
      } else {
        this.logger.error(
          'DeleteAccessKeycardDataOnLockUseCase',
          'Error deleting access-keycard in Omnilock',
          error,
        );
        throw new UnprocessableEntityException(
          `Failed to delete access-keycard data on lock. Error: ${errorMessage}`,
        );
      }
    }

    return {
      data: { message: 'AccessKeycard data on lock deleted successfully' },
    };
  }
}
