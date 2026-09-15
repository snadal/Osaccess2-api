import { LocksReconcileOnListThrottleService } from './locks-reconcile-on-list-throttle.service';

describe('LocksReconcileOnListThrottleService', () => {
  it('allows first run and throttles within TTL', () => {
    const service = new LocksReconcileOnListThrottleService(60_000);
    const now = 1_000_000;

    expect(service.shouldRun('plazaaragon', now)).toBe(true);
    expect(service.shouldRun('plazaaragon', now + 1_000)).toBe(false);
    expect(service.shouldRun('plazaaragon', now + 60_000)).toBe(true);
  });

  it('tracks tenants independently', () => {
    const service = new LocksReconcileOnListThrottleService(60_000);
    const now = 1_000_000;

    expect(service.shouldRun('a', now)).toBe(true);
    expect(service.shouldRun('b', now)).toBe(true);
    expect(service.shouldRun('a', now + 1)).toBe(false);
  });
});
