import { Injectable, Logger } from '@nestjs/common';
import { ContextIdFactory, ModuleRef } from '@nestjs/core';
import type { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';

import { PullLockSlotRecordsFromOmnilockUseCase } from './pull-lock-slot-records-from-omnilock.use-case';

export interface PullLockSlotRecordsFromOmnilockJobContext {
  tenantId: string;
  tenant: Tenant;
  traceId?: string;
}

/**
 * In-process queue for Omnilock openings pull.
 *
 * HTTP handlers return immediately; this singleton schedules REQUEST-scoped
 * processing under a synthetic request context (tenant + x-tenant-id) so
 * RepositoryService / Omnilock HTTP client keep working after the response.
 *
 * One active job per tenant (additional POSTs are acknowledged as alreadyRunning).
 */
@Injectable()
export class PullLockSlotRecordsFromOmnilockDispatcher {
  private readonly logger = new Logger(
    PullLockSlotRecordsFromOmnilockDispatcher.name,
  );
  private readonly runningTenantIds = new Set<string>();

  constructor(private readonly moduleRef: ModuleRef) {}

  /**
   * Schedules background processing for a tenant.
   * Safe under Node's single-threaded event loop: `has` + `add` run without await.
   *
   * @returns true when a pull for this tenant was already in progress
   */
  enqueue(job: PullLockSlotRecordsFromOmnilockJobContext): boolean {
    if (this.runningTenantIds.has(job.tenantId)) {
      this.logger.debug(
        `Enqueue skipped for tenant ${job.tenantId}: pull already running` +
          (job.traceId ? ` (trace ${job.traceId})` : '') +
          '.',
      );
      return true;
    }

    this.runningTenantIds.add(job.tenantId);
    this.logger.debug(
      `Enqueue accepted for tenant ${job.tenantId}` +
        (job.traceId ? ` (trace ${job.traceId})` : '') +
        `; active jobs=${this.runningTenantIds.size}.`,
    );

    void this.run(job)
      .catch(error => {
        const message =
          error instanceof Error ? error.message : 'Unknown error.';
        this.logger.warn(
          `Background Omnilock openings pull failed for tenant ${job.tenantId}: ${message}`,
        );
      })
      .finally(() => {
        this.runningTenantIds.delete(job.tenantId);
        this.logger.debug(
          `Cleared running flag for tenant ${job.tenantId}; active jobs=${this.runningTenantIds.size}.`,
        );
      });

    return false;
  }

  isRunning(tenantId: string): boolean {
    return this.runningTenantIds.has(tenantId);
  }

  private async run(
    job: PullLockSlotRecordsFromOmnilockJobContext,
  ): Promise<void> {
    this.logger.debug(
      `Background run starting for tenant ${job.tenantId}` +
        (job.traceId ? ` (trace ${job.traceId})` : '') +
        '.',
    );

    const fakeRequest = {
      headers: { 'x-tenant-id': job.tenantId },
      query: {},
      path: '/v1/lock-slot-records/pull-from-omnilock',
      tenant: job.tenant,
      traceId: job.traceId,
    };

    const contextId = ContextIdFactory.create();
    this.moduleRef.registerRequestByContextId(fakeRequest, contextId);

    const useCase = await this.moduleRef.resolve(
      PullLockSlotRecordsFromOmnilockUseCase,
      contextId,
      { strict: false },
    );

    this.logger.debug(
      `Resolved PullLockSlotRecordsFromOmnilockUseCase for tenant ${job.tenantId}; calling process().`,
    );

    const result = await useCase.process();
    this.logger.log(
      `Background Omnilock openings pull finished for tenant ${job.tenantId}: ` +
        `locks ${result.data.locksSynced}/${result.data.locksTotal}, ` +
        `created ${result.data.recordsCreated}, skipped ${result.data.recordsSkipped}, ` +
        `failed ${result.data.recordsFailed}`,
    );
  }
}
