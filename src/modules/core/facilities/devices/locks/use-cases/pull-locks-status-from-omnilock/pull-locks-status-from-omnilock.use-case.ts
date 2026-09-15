import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockOmnilockPullStatusService } from 'src/modules/core/facilities/devices/locks/services/lock-omnilock-pull-status.service';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface PullLocksStatusFromOmnilockData {
  total: number;
  synced: number;
  skipped: number;
  failed: number;
  removed: number;
}

@Injectable({ scope: Scope.REQUEST })
export class PullLocksStatusFromOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly lockOmnilockPullStatusService: LockOmnilockPullStatusService,
  ) {}

  async execute(): Promise<
    CommonSingleResponseDto<PullLocksStatusFromOmnilockData>
  > {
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

    const result: PullLocksStatusFromOmnilockData = {
      total: locks.length,
      synced: 0,
      skipped: 0,
      failed: 0,
      removed: 0,
    };

    const credentials =
      await this.lockOmnilockPullStatusService.resolveCredentials();
    if (!credentials) {
      return { data: { ...result, skipped: locks.length } };
    }

    // PULL OMNILOCK STATUS

    for (const lock of locks) {
      if (
        this.lockOmnilockPullStatusService.resolveOmnilockLockId(lock) === null
      ) {
        result.skipped += 1;
        continue;
      }

      try {
        const pullResult =
          await this.lockOmnilockPullStatusService.pullStatusDetailed(
            lock,
            credentials,
          );
        if (pullResult.outcome === 'removedBecauseMissingInOmnilock') {
          result.removed += 1;
        } else if (pullResult.outcome === 'updated') {
          result.synced += 1;
        } else {
          result.skipped += 1;
        }
      } catch (error) {
        result.failed += 1;
        this.logger.warn(
          'PullLocksStatusFromOmnilockUseCase',
          `Failed to pull lock status ${lock.id}: ${JSON.stringify(error)}`,
        );
      }
    }

    // RESPONSE

    return { data: result };
  }
}
