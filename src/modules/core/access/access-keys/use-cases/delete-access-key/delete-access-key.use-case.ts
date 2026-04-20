import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../entities/access-key.entity';
import { DeleteAccessKeycardDataOnLockUseCase } from '../../models/access-keycard-data-on-lock/delete-access-keycard-data-on-lock/delete-access-keycard-data-on-lock.use-case';
import { DeleteMobileAccessKeyUseCase } from '../../models/mobile-access-key/delete-mobile-access-key/delete-mobile-access-key.use-case';
import { DeletePinCodeUseCase } from '../../models/pin-code/delete-pin-code/delete-pin-code.use-case';
import { DeleteAccessKeyDto } from './delete-access-key.dto';

/*
  AccessKey deletion flow (step-by-step):
  1) Validate input and load the accessKey and its accessCredential.
  2) Execute type-specific deletion.
  3) Update invalidation timestamps when applicable.
  4) Soft delete the local accessKey record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly deleteAccessKeycardDataOnLockUseCase: DeleteAccessKeycardDataOnLockUseCase,
    private readonly deleteMobileAccessKeyUseCase: DeleteMobileAccessKeyUseCase,
    private readonly deletePinCodeUseCase: DeletePinCodeUseCase,
  ) {}

  async execute(
    deleteAccessKeyDto: DeleteAccessKeyDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // FIND EXISTING MODEL

    const existingAccessKey = await RepositoryUtils.getEntityByFieldName({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!existingAccessKey) {
      throw new BadRequestException('AccessKey not found.');
    }

    const accessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({
        id: existingAccessKey.accessCredentialId,
      });
    const accessCredential = accessCredentialResponse?.data;

    if (!accessCredential) {
      throw new BadRequestException('AccessCredential not found.');
    }

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'DeleteAccessKeyUseCase',
      `User ${requestUser?.id} has started to delete access-key ${existingAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${existingAccessKey.lockSlotId}`,
    );

    // EXTERNAL INVALIDATION + LOCAL SOFT-DELETE

    const { remoteSucceeded, error } = await this.invokeExternalInvalidation(
      existingAccessKey,
      accessCredential.type,
    );

    if (error) {
      existingAccessKey.error = error;
    }

    if (existingAccessKey.isActive) {
      existingAccessKey.isActive = false;
      if (remoteSucceeded) {
        existingAccessKey.isInvalidated = true;
        existingAccessKey.invalidatedAt =
          existingAccessKey.invalidatedAt || new Date();
      }
      existingAccessKey.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: keyRepository,
        entity: existingAccessKey,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    this.logger.debug(
      'DeleteAccessKeyUseCase',
      `User ${requestUser?.id} has deleted successfully access-key ${existingAccessKey.id} with access-credential ${accessCredential.id} and lock slot ${existingAccessKey.lockSlotId}`,
    );

    // RESPONSE

    return {
      data: {
        message: `AccessKey ${existingAccessKey.id} deleted successfully with access-credential ${accessCredential.id} and lock slot ${existingAccessKey.lockSlotId}`,
      },
    };
  }

  /**
   * Calls the remote (external) invalidation for a accessKey based on its accessCredential type.
   * Does NOT write to the database — callers are responsible for local soft-delete.
   *
   * Used by cascade-delete flows (DeleteAccessPolicyUseCase) that need to separate
   * external API calls from a single atomic DB transaction.
   */
  async invokeExternalInvalidation(
    key: AccessKey,
    accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  ): Promise<{ remoteSucceeded: boolean; error?: string }> {
    if (!key.isRecorded) {
      return { remoteSucceeded: false };
    }

    const timeStart = new Date();

    try {
      switch (accessCredentialType) {
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY:
          await this.deleteMobileAccessKeyUseCase.execute({ id: key.id });
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK:
          await this.deleteAccessKeycardDataOnLockUseCase.execute({
            id: key.id,
          });
          break;
        case ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE:
          await this.deletePinCodeUseCase.execute({ id: key.id });
          break;
        default:
          return { remoteSucceeded: false };
      }

      key.invalidationTime = new Date().getTime() - timeStart.getTime();
      return { remoteSucceeded: true };
    } catch (error) {
      this.logger.error(
        'DeleteAccessKeyUseCase.invokeExternalInvalidation',
        error.message,
        error.stack,
      );
      return { remoteSucceeded: false, error: error.message };
    }
  }
}
