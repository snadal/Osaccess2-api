import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockOmnilockSyncService } from 'src/modules/core/facilities/devices/locks/services/lock-omnilock-sync.service';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface SyncLocksOmnilockData {
  total: number;
  synced: number;
  skipped: number;
  failed: number;
}

@Injectable({ scope: Scope.REQUEST })
export class SyncLocksOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly lockOmnilockSyncService: LockOmnilockSyncService,
  ) {}

  async execute(): Promise<CommonSingleResponseDto<SyncLocksOmnilockData>> {
    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // BUILD QUERY

    const queryBuilder = lockRepository.createQueryBuilder('Lock');

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });

    queryBuilder.andWhere('Lock.externalId IS NOT NULL');

    // QUERY EXECUTION

    const [locks] = await RepositoryUtils.getEntitiesByQueryBuilder<Lock>({
      queryBuilder,
      logger: this.logger,
    });

    const result: SyncLocksOmnilockData = {
      total: locks.length,
      synced: 0,
      skipped: 0,
      failed: 0,
    };

    const credentials = await this.lockOmnilockSyncService.resolveCredentials();
    if (!credentials) {
      return { data: { ...result, skipped: locks.length } };
    }

    // SYNC OMNILOCK STATUS

    for (const lock of locks) {
      if (this.lockOmnilockSyncService.resolveOmnilockLockId(lock) === null) {
        result.skipped += 1;
        continue;
      }

      try {
        await this.lockOmnilockSyncService.syncLock(lock, credentials);
        result.synced += 1;
      } catch (error) {
        result.failed += 1;
        this.logger.warn(
          'SyncLocksOmnilockUseCase',
          `Failed to sync lock ${lock.id}: ${JSON.stringify(error)}`,
        );
      }
    }

    // RESPONSE

    return { data: result };
  }
}
