import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import type { OmnilockLockHistoryListItem } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-history/omnilock-list-lock-history.dto';
import { OmnilockListLockHistoryUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-history/omnilock-list-lock-history.use-case';
import { extractOmnilockPaginatedList } from 'src/modules/integrations/omnilock/shared/omnilock-paginated-list.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { buildLockSlotRecordExternalId } from '../../utils/build-lock-slot-record-external-id.util';
import { CreateLockSlotRecordUseCase } from '../create-lock-slot-record/create-lock-slot-record.use-case';
import { PullLockSlotRecordsFromOmnilockDispatcher } from './pull-lock-slot-records-from-omnilock.dispatcher';

const HISTORY_PAGE_SIZE = 100;
/** Hard cap so a broken Omnilock `pages` value cannot loop forever. */
const MAX_HISTORY_PAGES = 500;

export interface PullLockSlotRecordsFromOmnilockAcceptedData {
  accepted: true;
  /** True when a pull for this tenant was already running. */
  alreadyRunning: boolean;
}

export interface PullLockSlotRecordsFromOmnilockData {
  locksTotal: number;
  locksSynced: number;
  locksSkipped: number;
  locksFailed: number;
  recordsCreated: number;
  recordsSkipped: number;
  recordsFailed: number;
}

/**
 * Enqueues Omnilock `lock/history` pull for all active locks with `externalId`.
 * HTTP returns immediately; heavy work runs via
 * {@link PullLockSlotRecordsFromOmnilockDispatcher} → {@link process}.
 */
@Injectable({ scope: Scope.REQUEST })
export class PullLockSlotRecordsFromOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly omnilockListLockHistoryUseCase: OmnilockListLockHistoryUseCase,
    private readonly createLockSlotRecordUseCase: CreateLockSlotRecordUseCase,
    private readonly dispatcher: PullLockSlotRecordsFromOmnilockDispatcher,
  ) {}

  /**
   * Accept the pull request and schedule background processing.
   */
  async execute(): Promise<
    CommonSingleResponseDto<PullLockSlotRecordsFromOmnilockAcceptedData>
  > {
    const tenantId = this.requestContext.tenantId;
    const tenant = this.requestContext.tenant;

    if (!tenantId || !tenant) {
      throw new BadRequestException(
        'Tenant context is required to pull openings from Omnilock.',
      );
    }

    const alreadyRunning = this.dispatcher.enqueue({
      tenantId,
      tenant,
      traceId: this.requestContext.traceId,
    });

    this.logger.debug(
      'PullLockSlotRecordsFromOmnilockUseCase',
      alreadyRunning
        ? `Pull ACK for tenant ${tenantId}: already running (no new job).`
        : `Pull ACK for tenant ${tenantId}: accepted and scheduled.`,
    );

    return {
      data: {
        accepted: true,
        alreadyRunning,
      },
    };
  }

  /**
   * Pulls Omnilock history and creates missing lock-slot-records.
   * Invoked by the dispatcher under a synthetic request context.
   */
  async process(): Promise<
    CommonSingleResponseDto<PullLockSlotRecordsFromOmnilockData>
  > {
    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);
    const lockSlotRecordRepository: Repository<LockSlotRecord> =
      await this.repositoryService.getRepository(LockSlotRecord);

    const queryBuilder = lockRepository.createQueryBuilder('Lock');
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });
    queryBuilder.andWhere('Lock.externalId IS NOT NULL');

    const [locks] = await RepositoryUtils.getEntitiesByQueryBuilder<Lock>({
      queryBuilder,
      logger: this.logger,
    });

    const result: PullLockSlotRecordsFromOmnilockData = {
      locksTotal: locks.length,
      locksSynced: 0,
      locksSkipped: 0,
      locksFailed: 0,
      recordsCreated: 0,
      recordsSkipped: 0,
      recordsFailed: 0,
    };

    this.logger.debug(
      'PullLockSlotRecordsFromOmnilockUseCase',
      `process() started: ${locks.length} active lock(s) with externalId.`,
    );

    for (let index = 0; index < locks.length; index += 1) {
      const lock = locks[index];
      const progress = `${index + 1}/${locks.length}`;
      const omnilockLockId = Number(lock.externalId);
      if (!Number.isFinite(omnilockLockId) || omnilockLockId <= 0) {
        result.locksSkipped += 1;
        this.logger.debug(
          'PullLockSlotRecordsFromOmnilockUseCase',
          `[${progress}] Skipping lock ${lock.id}: invalid externalId "${lock.externalId}".`,
        );
        continue;
      }

      try {
        this.logger.debug(
          'PullLockSlotRecordsFromOmnilockUseCase',
          `[${progress}] Fetching Omnilock history for lock ${lock.id} (externalId ${omnilockLockId}).`,
        );
        const historyItems = await this.fetchAllHistory(omnilockLockId);
        let created = 0;
        let skipped = 0;
        let failed = 0;
        for (const item of historyItems) {
          const outcome = await this.processHistoryItem(
            item,
            omnilockLockId,
            lockSlotRecordRepository,
          );
          if (outcome === 'created') {
            result.recordsCreated += 1;
            created += 1;
          } else if (outcome === 'skipped') {
            result.recordsSkipped += 1;
            skipped += 1;
          } else {
            result.recordsFailed += 1;
            failed += 1;
          }
        }
        result.locksSynced += 1;
        this.logger.debug(
          'PullLockSlotRecordsFromOmnilockUseCase',
          `[${progress}] Lock ${lock.id} done: history=${historyItems.length}, created=${created}, skipped=${skipped}, failed=${failed}.`,
        );
      } catch (error) {
        result.locksFailed += 1;
        const message =
          error instanceof Error ? error.message : 'Unknown Omnilock error.';
        this.logger.warn(
          'PullLockSlotRecordsFromOmnilockUseCase',
          `Failed to sync history for lock ${lock.id} (externalId ${lock.externalId}): ${message}`,
        );
      }
    }

    this.logger.debug(
      'PullLockSlotRecordsFromOmnilockUseCase',
      `process() finished: locks ${result.locksSynced}/${result.locksTotal} ` +
        `(skipped=${result.locksSkipped}, failed=${result.locksFailed}); ` +
        `records created=${result.recordsCreated}, skipped=${result.recordsSkipped}, failed=${result.recordsFailed}.`,
    );

    return { data: result };
  }

  private async fetchAllHistory(
    omnilockLockId: number,
  ): Promise<OmnilockLockHistoryListItem[]> {
    const all: OmnilockLockHistoryListItem[] = [];
    let pageNo = 1;
    let totalPages = 1;

    while (pageNo <= totalPages && pageNo <= MAX_HISTORY_PAGES) {
      this.logger.debug(
        'PullLockSlotRecordsFromOmnilockUseCase',
        `Omnilock lock ${omnilockLockId}: fetching history page ${pageNo}` +
          (totalPages > 1 ? `/${totalPages}` : '') +
          '.',
      );

      const response = await this.omnilockListLockHistoryUseCase.execute({
        ID: omnilockLockId,
        pageNo,
        pageSize: HISTORY_PAGE_SIZE,
      });

      const payload = response.data as Record<string, unknown>;
      const list =
        extractOmnilockPaginatedList<OmnilockLockHistoryListItem>(payload);
      all.push(...list);

      const pages = Number(response.data.pages);
      totalPages =
        Number.isFinite(pages) && pages > 0
          ? Math.min(pages, MAX_HISTORY_PAGES)
          : list.length < HISTORY_PAGE_SIZE
            ? pageNo
            : pageNo + 1;

      this.logger.debug(
        'PullLockSlotRecordsFromOmnilockUseCase',
        `Omnilock lock ${omnilockLockId}: page ${pageNo} returned ${list.length} item(s) ` +
          `(running total ${all.length}, pages=${totalPages}).`,
      );

      if (list.length === 0) {
        break;
      }

      pageNo += 1;
    }

    return all;
  }

  /**
   * Same mapping as OmnilockExtensionWebhookUseCase → CreateLockSlotRecordUseCase.
   * Always calls create so existing rows can be relation-backfilled; metrics use
   * a pre-check on `externalId` (created vs skipped). Create stays idempotent.
   */
  private async processHistoryItem(
    item: OmnilockLockHistoryListItem,
    fallbackLockId: number,
    lockSlotRecordRepository: Repository<LockSlotRecord>,
  ): Promise<'created' | 'skipped' | 'failed'> {
    const lockId = Number(item.lockId ?? fallbackLockId);
    const recordType = Number(item.recordType);
    const success = Number(item.success);
    const lockDateMs = Number(item.lockDate);
    const serverDateMs = Number(item.serverDate);

    if (
      !Number.isFinite(lockId) ||
      !Number.isFinite(recordType) ||
      !Number.isFinite(success) ||
      !Number.isFinite(lockDateMs) ||
      !Number.isFinite(serverDateMs)
    ) {
      return 'failed';
    }

    const externalId = buildLockSlotRecordExternalId({
      lockId,
      lockDate: lockDateMs,
      recordType,
    });

    try {
      const existingBefore = await lockSlotRecordRepository.findOne({
        where: { externalId },
        select: ['id'],
      });

      await this.createLockSlotRecordUseCase.execute({
        lockId,
        serverDate: new Date(serverDateMs),
        lockDate: new Date(lockDateMs),
        recordType,
        success,
        // Omnilock history may send the pin as keyboardPwd or accessKeyboardPwd
        keyboardPwd: item.keyboardPwd ?? item.accessKeyboardPwd,
        username: item.username,
      });

      return existingBefore ? 'skipped' : 'created';
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error.';
      this.logger.warn(
        'PullLockSlotRecordsFromOmnilockUseCase',
        `Failed to process history item for Omnilock lock ${fallbackLockId}: ${message}`,
      );
      return 'failed';
    }
  }
}
