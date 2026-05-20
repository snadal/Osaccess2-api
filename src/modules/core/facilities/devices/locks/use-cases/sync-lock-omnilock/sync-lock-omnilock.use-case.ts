import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockOmnilockSyncService } from 'src/modules/core/facilities/devices/locks/services/lock-omnilock-sync.service';
import { GetLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { SyncLockOmnilockDto } from './sync-lock-omnilock.dto';

@Injectable({ scope: Scope.REQUEST })
export class SyncLockOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly lockOmnilockSyncService: LockOmnilockSyncService,
  ) {}

  async execute(
    syncLockOmnilockDto: SyncLockOmnilockDto,
  ): Promise<{ data: Lock }> {
    // INPUT DESTRUCTURING

    const { id } = syncLockOmnilockDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Lock id must be provided to sync Omnilock status.',
      );
    }

    // GET EXISTING LOCK

    let existingLock: Lock;
    try {
      const response = await this.getLockUseCase.execute({ id });
      existingLock = response.data;
    } catch (error) {
      this.logger.warn('POST /locks/:id/sync-omnilock', error.message);
      throw new NotFoundException('Lock not found.');
    }

    if (!existingLock.externalId) {
      throw new BadRequestException(
        'Lock does not have an externalId. Cannot sync Omnilock status.',
      );
    }

    // SYNC OMNILOCK STATUS

    const updatedLock =
      await this.lockOmnilockSyncService.syncLock(existingLock);

    // RESPONSE

    return { data: updatedLock };
  }
}
