import { Injectable, Logger } from '@nestjs/common';
import {
  TENANT_MIGRATIONS_CACHE_TTL_MS,
  TENANT_MIGRATIONS_ENABLED,
  TENANT_MIGRATIONS_TIMEOUT_MS,
} from 'src/config';
import { DataSource } from 'typeorm';

interface MigrationState {
  lastCheckedAt: number;
}

@Injectable()
export class TenantMigrationService {
  private readonly logger = new Logger(TenantMigrationService.name);
  private readonly inflight = new Map<string, Promise<void>>();
  private readonly state = new Map<string, MigrationState>();

  async ensureTenantSchemaUpToDate(
    tenantId: string,
    dataSource: DataSource,
  ): Promise<void> {
    if (TENANT_MIGRATIONS_ENABLED !== 'true') {
      return;
    }

    const cached = this.state.get(tenantId);
    const now = Date.now();
    if (cached && now - cached.lastCheckedAt < TENANT_MIGRATIONS_CACHE_TTL_MS) {
      return;
    }

    const pending = this.inflight.get(tenantId);
    if (pending !== undefined) {
      return pending;
    }

    const promise = this.runWithTimeout(
      this.checkAndRunMigrations(tenantId, dataSource),
      TENANT_MIGRATIONS_TIMEOUT_MS,
      `Tenant migration timeout after ${TENANT_MIGRATIONS_TIMEOUT_MS}ms for tenant '${tenantId}'.`,
    )
      .then(() => {
        this.state.set(tenantId, { lastCheckedAt: Date.now() });
      })
      .finally(() => {
        this.inflight.delete(tenantId);
      });

    this.inflight.set(tenantId, promise);
    return promise;
  }

  private async checkAndRunMigrations(
    tenantId: string,
    dataSource: DataSource,
  ): Promise<void> {
    const hasPendingMigrations = await dataSource.showMigrations();
    if (!hasPendingMigrations) {
      return;
    }

    this.logger.warn(
      `Pending migrations detected for tenant '${tenantId}'. Running migrations on-demand.`,
    );
    await dataSource.runMigrations();
    this.logger.log(`Migrations completed for tenant '${tenantId}'.`);
  }

  private async runWithTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number,
    timeoutMessage: string,
  ): Promise<T> {
    let timeoutHandle: NodeJS.Timeout | null = null;

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        reject(new Error(timeoutMessage));
      }, timeoutMs);
      timeoutHandle.unref?.();
    });

    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }
}
