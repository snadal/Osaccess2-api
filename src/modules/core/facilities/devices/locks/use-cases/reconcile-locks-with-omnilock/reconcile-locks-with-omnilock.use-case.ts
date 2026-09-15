import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import { OmnilockListLocksUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { fetchAllOmnilockLocks } from 'src/modules/integrations/omnilock/shared/omnilock-fetch-all-locks.util';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ReconcileLocksWithOmnilockData,
  ReconcileLocksWithOmnilockDto,
  ReconcileLocksWithOmnilockLockSummary,
  ReconcileLocksWithOmnilockOmnilockOnlySummary,
} from './reconcile-locks-with-omnilock.dto';

@Injectable({ scope: Scope.REQUEST })
export class ReconcileLocksWithOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListLocksUseCase: OmnilockListLocksUseCase,
    private readonly deleteLockUseCase: DeleteLockUseCase,
  ) {}

  async execute(
    reconcileLocksWithOmnilockDto: ReconcileLocksWithOmnilockDto = {},
  ): Promise<CommonSingleResponseDto<ReconcileLocksWithOmnilockData>> {
    const dryRun = reconcileLocksWithOmnilockDto.dryRun === true;

    const empty = (
      partial: Partial<ReconcileLocksWithOmnilockData>,
    ): CommonSingleResponseDto<ReconcileLocksWithOmnilockData> => ({
      data: {
        dryRun,
        skipped: false,
        omnilockCount: 0,
        localActiveCount: 0,
        removed: [],
        kept: [],
        omnilockOnly: [],
        ...partial,
      },
    });

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    const queryBuilder = lockRepository.createQueryBuilder('Lock');
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });
    queryBuilder.andWhere('Lock.externalId IS NOT NULL');
    queryBuilder.andWhere("TRIM(Lock.externalId) <> ''");

    const [localLocks] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Lock>({
        queryBuilder,
        logger: this.logger,
      });

    let credentials: {
      omnilockClientId: string;
      omnilockMasterAccessToken: string;
    };

    try {
      const credentialsResponse =
        await this.omnilockGetCredentialsUseCase.execute({
          doLogin: true,
        });
      const { omnilockClientId, omnilockMasterAccessToken } =
        credentialsResponse.data;
      if (!omnilockClientId || !omnilockMasterAccessToken) {
        this.logger.warn(
          'ReconcileLocksWithOmnilockUseCase',
          'Skipping reconcile: missing Omnilock clientId or token.',
        );
        return empty({
          skipped: true,
          reason: 'Missing Omnilock credentials.',
          localActiveCount: localLocks.length,
        });
      }
      credentials = { omnilockClientId, omnilockMasterAccessToken };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown credentials error.';
      this.logger.warn(
        'ReconcileLocksWithOmnilockUseCase',
        `Skipping reconcile: failed to resolve Omnilock credentials. ${message}`,
      );
      return empty({
        skipped: true,
        reason: message,
        localActiveCount: localLocks.length,
      });
    }

    let omnilockLocks;
    try {
      omnilockLocks = await fetchAllOmnilockLocks({
        omnilockListLocksUseCase: this.omnilockListLocksUseCase,
        clientId: credentials.omnilockClientId,
        token: credentials.omnilockMasterAccessToken,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown Omnilock list error.';
      this.logger.warn(
        'ReconcileLocksWithOmnilockUseCase',
        `Skipping reconcile: Omnilock lock/list failed. ${message}`,
      );
      return empty({
        skipped: true,
        reason: message,
        localActiveCount: localLocks.length,
      });
    }

    const omnilockIds = new Set(
      omnilockLocks
        .map(entry =>
          entry.lockId === null || entry.lockId === undefined
            ? null
            : String(entry.lockId),
        )
        .filter((id): id is string => !!id),
    );

    const localExternalIds = new Set(
      localLocks
        .map(lock => lock.externalId?.trim())
        .filter((id): id is string => !!id),
    );

    const removed: ReconcileLocksWithOmnilockLockSummary[] = [];
    const kept: ReconcileLocksWithOmnilockLockSummary[] = [];

    for (const lock of localLocks) {
      const externalId = lock.externalId?.trim() ?? '';
      const summary = this.toLocalSummary(lock);

      if (!externalId || !omnilockIds.has(externalId)) {
        removed.push(summary);
        if (!dryRun) {
          try {
            await this.deleteLockUseCase.execute({ id: lock.id });
          } catch (error) {
            const message =
              error instanceof Error ? error.message : 'Unknown delete error.';
            this.logger.warn(
              'ReconcileLocksWithOmnilockUseCase',
              `Failed to delete zombie lock ${lock.id}: ${message}`,
            );
          }
        }
      } else {
        kept.push(summary);
      }
    }

    const omnilockOnly: ReconcileLocksWithOmnilockOmnilockOnlySummary[] =
      omnilockLocks
        .filter(entry => {
          const id =
            entry.lockId === null || entry.lockId === undefined
              ? ''
              : String(entry.lockId);
          return id && !localExternalIds.has(id);
        })
        .map(entry => ({
          lockId: String(entry.lockId),
          lockMac: entry.lockMac ?? null,
          lockAlias: entry.lockAlias ?? null,
        }));

    if (removed.length > 0) {
      this.logger.warn(
        'ReconcileLocksWithOmnilockUseCase',
        `${dryRun ? 'Dry-run would remove' : 'Removed'} ${removed.length} zombie lock(s): ${removed
          .map(item => `${item.id}/${item.externalId}`)
          .join(', ')}.`,
      );
    }

    return {
      data: {
        dryRun,
        skipped: false,
        omnilockCount: omnilockIds.size,
        localActiveCount: localLocks.length,
        removed,
        kept,
        omnilockOnly,
      },
    };
  }

  private toLocalSummary(lock: Lock): ReconcileLocksWithOmnilockLockSummary {
    return {
      id: lock.id,
      externalId: lock.externalId ?? null,
      lockSlotId: lock.lockSlotId ?? null,
      macAddress: lock.macAddress ?? null,
      alias: lock.alias ?? null,
    };
  }
}
