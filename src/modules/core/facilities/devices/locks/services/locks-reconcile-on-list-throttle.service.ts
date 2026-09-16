import { Injectable, Optional } from '@nestjs/common';

/**
 * TEMPORARY — feature/344 reconcile-on-list (always on until removed in code)
 * Remove after cleanup release: see docs/features/FEATURE_344_LOCKS_RECONCILE_WITH_OMNILOCK.md § Retirada
 *
 * Default-scoped singleton so throttle timestamps survive across REQUEST-scoped use cases.
 */
@Injectable()
export class LocksReconcileOnListThrottleService {
  private readonly lastRunByTenant = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(@Optional() ttlMs = 5 * 60 * 1000) {
    this.ttlMs = ttlMs;
  }

  shouldRun(tenantKey: string, now = Date.now()): boolean {
    const key = tenantKey.trim() || '_unknown';
    const lastRun = this.lastRunByTenant.get(key);
    if (lastRun !== undefined && now - lastRun < this.ttlMs) {
      return false;
    }
    this.lastRunByTenant.set(key, now);
    return true;
  }

  /** Test helper */
  clear(): void {
    this.lastRunByTenant.clear();
  }
}
