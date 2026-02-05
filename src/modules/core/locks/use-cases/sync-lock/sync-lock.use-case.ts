import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { GetLockUseCase } from 'src/modules/core/locks/use-cases/get-lock/get-lock.use-case';
import { UpdateLockUseCase } from 'src/modules/core/locks/use-cases/update-lock/update-lock.use-case';
import { OmnilockGetLockDetailUseCase } from 'src/modules/integrations/omnilock/modules/lock/use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { SyncLockDto } from './sync-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class SyncLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly updateLockUseCase: UpdateLockUseCase,
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
  ) {}

  async execute(syncLockDto: SyncLockDto): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const { id } = syncLockDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Lock id must be provided to sync the lock.',
      );
    }

    // GET EXISTING LOCK

    let existingLock: Lock;
    try {
      const response = await this.getLockUseCase.execute({
        id,
      });
      existingLock = response.data;
    } catch (error) {
      this.logger.warn('POST /locks/sync', error.message);
      throw new NotFoundException(`Lock not found.`);
    }

    // GET OMNILOCK LOCK DETAIL

    if (!existingLock.externalId) {
      throw new BadRequestException(
        'Lock does not have an externalId. Cannot sync with Omnilock.',
      );
    }

    let omnilockLockDetail;
    try {
      const omnilockResponse = await this.omnilockGetLockDetailUseCase.execute({
        ID: existingLock.externalId.toString(),
      });

      // Handle response structure - the data might be nested or direct
      omnilockLockDetail = omnilockResponse.data?.data || omnilockResponse.data;
    } catch (error) {
      this.logger.warn(
        'POST /locks/sync',
        `Failed to get Omnilock lock detail: ${error.message}`,
      );
      throw new BadRequestException(
        `Failed to retrieve lock details from Omnilock: ${error.message}`,
      );
    }

    // MAP OMNILOCK DATA TO LOCK ENTITY

    const updateData: Partial<Lock> = {};

    // Map fields from Omnilock response to Lock entity
    if (omnilockLockDetail.lockId !== undefined) {
      updateData.externalId = omnilockLockDetail.lockId.toString();
    }

    if (omnilockLockDetail.lockName !== undefined) {
      updateData.name = omnilockLockDetail.lockName;
    }

    if (omnilockLockDetail.lockAlias !== undefined) {
      updateData.alias = omnilockLockDetail.lockAlias;
    }

    if (omnilockLockDetail.lockMac !== undefined) {
      updateData.macAddress = omnilockLockDetail.lockMac;
    }

    if (omnilockLockDetail.featureValue !== undefined) {
      updateData.featureValue = omnilockLockDetail.featureValue;
    }

    if (omnilockLockDetail.specialValue !== undefined) {
      updateData.specialValue = omnilockLockDetail.specialValue.toString();
    }

    if (omnilockLockDetail.firmwareRevision !== undefined) {
      updateData.firmwareRevision = omnilockLockDetail.firmwareRevision;
    }

    if (omnilockLockDetail.autoLockTime !== undefined) {
      updateData.autoLockTime = omnilockLockDetail.autoLockTime;
    }

    if (omnilockLockDetail.timezoneRawOffset !== undefined) {
      // Keep timezoneRawOffset in milliseconds
      updateData.timezoneOffset = omnilockLockDetail.timezoneRawOffset;
    }

    if (omnilockLockDetail.lockSound !== undefined) {
      // Convert number to boolean: 1 = true, 0 = false
      updateData.hasSound = omnilockLockDetail.lockSound === 1;
    }

    // UPDATE LOCK

    const updatedLock = await this.updateLockUseCase.execute({
      id: existingLock.id,
      ...updateData,
    });

    // RESPONSE

    return { data: updatedLock.data };
  }
}
