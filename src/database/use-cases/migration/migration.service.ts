import { Injectable, Logger } from '@nestjs/common';
import {
  DB_MIGRATIONS_CACHE_TTL_MS,
  DB_MIGRATIONS_ENABLED,
  DB_MIGRATIONS_TIMEOUT_MS,
} from 'src/config';
import { migrations } from 'src/migrations/migrations';
import { DataSource } from 'typeorm';

export const MIGRATION_SCOPE_DEFAULT = 'default';

interface MigrationState {
  lastCheckedAt: number;
}

@Injectable()
export class MigrationService {
  private readonly logger = new Logger(MigrationService.name);
  private readonly inflight = new Map<string, Promise<void>>();
  private readonly state = new Map<string, MigrationState>();
  private warnedEmptyMigrations = false;

  async ensureSchemaUpToDate(
    scopeKey: string,
    dataSource: DataSource,
  ): Promise<void> {
    if (DB_MIGRATIONS_ENABLED !== 'true') {
      return;
    }

    if (migrations.length === 0 && !this.warnedEmptyMigrations) {
      this.warnedEmptyMigrations = true;
      this.logger.error(
        'No migrations registered in src/migrations/migrations.ts — tenant databases will not be created automatically.',
      );
    }

    const cached = this.state.get(scopeKey);
    const now = Date.now();
    if (cached && now - cached.lastCheckedAt < DB_MIGRATIONS_CACHE_TTL_MS) {
      return;
    }

    const pending = this.inflight.get(scopeKey);
    if (pending !== undefined) {
      return pending;
    }

    const promise = this.runWithTimeout(
      this.checkAndRunMigrations(scopeKey, dataSource),
      DB_MIGRATIONS_TIMEOUT_MS,
      `Migration timeout after ${DB_MIGRATIONS_TIMEOUT_MS}ms for scope '${scopeKey}'.`,
    )
      .then(() => {
        this.state.set(scopeKey, { lastCheckedAt: Date.now() });
      })
      .finally(() => {
        this.inflight.delete(scopeKey);
      });

    this.inflight.set(scopeKey, promise);
    return promise;
  }

  private async checkAndRunMigrations(
    scopeKey: string,
    dataSource: DataSource,
  ): Promise<void> {
    const hasPendingMigrations = await dataSource.showMigrations();
    if (!hasPendingMigrations) {
      return;
    }

    this.logger.warn(
      `Pending migrations detected for scope '${scopeKey}'. Running migrations.`,
    );
    await dataSource.runMigrations();
    this.logger.log(`Migrations completed for scope '${scopeKey}'.`);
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
