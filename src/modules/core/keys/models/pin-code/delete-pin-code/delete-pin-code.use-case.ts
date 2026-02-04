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
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { DeleteOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../../entities/key.entity';
import { DeletePinCodeDto } from './delete-pin-code.dto';

/*
  Pin Code deletion flow (step-by-step):
  1) Validate input and load key.
  2) Resolve lock externalId and password id.
  3) Retrieve Omnilock credentials with doLogin true.
  4) Call Omnilock password delete.
  5) Soft delete the local key record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeletePinCodeUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly deleteOmnilockPasswordUseCase: DeleteOmnilockPasswordUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deletePinCodeDto: DeletePinCodeDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deletePinCodeDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // FIND EXISTING KEY

    const key = await RepositoryUtils.getEntityByFieldName<Key>({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!key) {
      throw new NotFoundException('Key not found.');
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
        'DeletePinCodeUseCase',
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
        'DeletePinCodeUseCase',
        'Error getting Omnilock credentials',
        error,
      );
    }

    if (
      !masterOmnilockCredentials?.clientId ||
      !masterOmnilockCredentials?.access_token
    ) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock credentials for password delete.',
      );
    }

    // DELETE PASSWORD IN OMNILOCK

    try {
      await this.deleteOmnilockPasswordUseCase.execute({
        clientId: masterOmnilockCredentials.clientId,
        token: masterOmnilockCredentials.access_token,
        ID: lockSlot.lock.externalId.toString(),
        passID: key.externalId.toString(),
        type: '2',
      });
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      this.logger.error(
        'DeletePinCodeUseCase',
        'Error deleting pin code in Omnilock',
        error,
      );
      throw new UnprocessableEntityException(
        `Failed to delete pin code. Error: ${errorMessage}`,
      );
    }

    // SOFT DELETE LOCAL KEY

    if (key.isActive) {
      key.isActive = false;
      key.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: keyRepository,
        entity: key,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    return { data: { message: 'Pin code deleted successfully' } };
  }
}
