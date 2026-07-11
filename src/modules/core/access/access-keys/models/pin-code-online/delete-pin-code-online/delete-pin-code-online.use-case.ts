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
import { OmnilockDeletePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-delete-password/omnilock-delete-password.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../../entities/access-key.entity';
import { DeletePinCodeOnlineDto } from './delete-pin-code-online.dto';

/*
  Pin Code deletion flow (step-by-step):
  1) Validate input and load accessKey.
  2) Resolve lock externalId and password id.
  3) Retrieve Omnilock accessCredentials with doLogin true.
  4) Call Omnilock password delete.
  5) Soft delete the local accessKey record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeletePinCodeOnlineUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockDeletePasswordUseCase: OmnilockDeletePasswordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deletePinCodeOnlineDto: DeletePinCodeOnlineDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deletePinCodeOnlineDto;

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

    if (!key.externalId) {
      throw new UnprocessableEntityException(
        'Password id not found. A pin code externalId is required to delete.',
      );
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
        'DeletePinCodeOnlineUseCase',
        'Error getting lockSlot',
        error,
      );
    }

    if (!lockSlot?.lockId || !lockSlot.lock) {
      throw new UnprocessableEntityException('Lock slot not valid.');
    }

    if (!lockSlot.lock.externalId) {
      throw new UnprocessableEntityException(
        'Lock externalId not valid. A lock is required to delete a pin code.',
      );
    }

    // DELETE PASSWORD IN OMNILOCK

    const lockExternalId = lockSlot.lock.externalId;
    const passId = parseInt(key.externalId, 10);

    this.logger.debug(
      'DeletePinCodeOnlineUseCase',
      `Deleting pin code with id ${id} in Omnilock with lockId ${lockExternalId} and passID ${passId}`,
    );

    try {
      await this.omnilockDeletePasswordUseCase.execute({
        ID: parseInt(lockExternalId, 10),
        passID: passId,
        type: 2,
      });

      this.logger.debug(
        'DeletePinCodeOnlineUseCase',
        `Pin code with id ${id} deleted successfully in Omnilock with lockId ${lockExternalId} and passID ${passId}`,
      );
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      this.logger.error(
        'DeletePinCodeOnlineUseCase',
        'Error deleting pin code in Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to delete pin code. Error: ${errorMessage}`,
      );
    }

    return { data: { message: 'Pin code deleted successfully' } };
  }
}
