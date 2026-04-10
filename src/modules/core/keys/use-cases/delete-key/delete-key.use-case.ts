import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../entities/key.entity';
import { DeleteKeycardDataOnLockUseCase } from '../../models/keycard-data-on-lock/delete-keycard-data-on-lock/delete-keycard-data-on-lock.use-case';
import { DeleteMobileKeyUseCase } from '../../models/mobile-key/delete-mobile-key/delete-mobile-key.use-case';
import { DeletePinCodeUseCase } from '../../models/pin-code/delete-pin-code/delete-pin-code.use-case';
import { DeleteKeyDto } from './delete-key.dto';

/*
  Key deletion flow (step-by-step):
  1) Validate input and load the key and its method.
  2) Execute type-specific deletion.
  3) Update invalidation timestamps when applicable.
  4) Soft delete the local key record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly deleteKeycardDataOnLockUseCase: DeleteKeycardDataOnLockUseCase,
    private readonly deleteMobileKeyUseCase: DeleteMobileKeyUseCase,
    private readonly deletePinCodeUseCase: DeletePinCodeUseCase,
  ) {}

  async execute(deleteKeyDto: DeleteKeyDto): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // FIND EXISTING MODEL

    const existingKey = await RepositoryUtils.getEntityByFieldName({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!existingKey) {
      throw new BadRequestException('Key not found.');
    }

    const methodResponse = await this.getMethodUseCase.execute({
      id: existingKey.methodId,
    });
    const method = methodResponse?.data;

    if (!method) {
      throw new BadRequestException('Method not found.');
    }

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'DeleteKeyUseCase',
      `User ${requestUser?.id} has started to delete key ${existingKey.id} with method ${method.id} and lock slot ${existingKey.lockSlotId}`,
    );

    // EXTERNAL INVALIDATION + LOCAL SOFT-DELETE

    const { remoteSucceeded, error } = await this.invokeExternalInvalidation(
      existingKey,
      method.type,
    );

    if (error) {
      existingKey.error = error;
    }

    if (existingKey.isActive) {
      existingKey.isActive = false;
      if (remoteSucceeded) {
        existingKey.isInvalidated = true;
        existingKey.invalidatedAt = existingKey.invalidatedAt || new Date();
      }
      existingKey.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: keyRepository,
        entity: existingKey,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    this.logger.debug(
      'DeleteKeyUseCase',
      `User ${requestUser?.id} has deleted successfully key ${existingKey.id} with method ${method.id} and lock slot ${existingKey.lockSlotId}`,
    );

    // RESPONSE

    return {
      data: {
        message: `Key ${existingKey.id} deleted successfully with method ${method.id} and lock slot ${existingKey.lockSlotId}`,
      },
    };
  }

  /**
   * Calls the remote (external) invalidation for a key based on its method type.
   * Does NOT write to the database — callers are responsible for local soft-delete.
   *
   * Used by cascade-delete flows (DeletePermissionUseCase) that need to separate
   * external API calls from a single atomic DB transaction.
   */
  async invokeExternalInvalidation(
    key: Key,
    methodType: METHOD_ENTITY_TYPE_ENUM,
  ): Promise<{ remoteSucceeded: boolean; error?: string }> {
    if (!key.isRecorded) {
      return { remoteSucceeded: false };
    }

    const timeStart = new Date();

    try {
      switch (methodType) {
        case METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY:
          await this.deleteMobileKeyUseCase.execute({ id: key.id });
          break;
        case METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK:
          await this.deleteKeycardDataOnLockUseCase.execute({ id: key.id });
          break;
        case METHOD_ENTITY_TYPE_ENUM.PIN_CODE:
          await this.deletePinCodeUseCase.execute({ id: key.id });
          break;
        default:
          return { remoteSucceeded: false };
      }

      key.invalidationTime = new Date().getTime() - timeStart.getTime();
      return { remoteSucceeded: true };
    } catch (error) {
      this.logger.error(
        'DeleteKeyUseCase.invokeExternalInvalidation',
        error.message,
        error.stack,
      );
      return { remoteSucceeded: false, error: error.message };
    }
  }
}
