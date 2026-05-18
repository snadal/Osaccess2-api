import { type ExecutionContext } from '@nestjs/common';

import { RightsGuard } from './rights.guard';

describe('RightsGuard (deprecated no-op)', () => {
  it('always allows so enforcement happens in RightsEnforcementInterceptor', () => {
    const guard = new RightsGuard();
    const context = {
      switchToHttp: () => ({ getRequest: () => ({ user: null }) }),
    } as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });
});
