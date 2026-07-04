import {
  type CallHandler,
  type ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { type Reflector } from '@nestjs/core';
import { of } from 'rxjs';
import type { RightKey } from 'src/modules/core/iam/rights/rights-catalog';
import { ROLE_NAMES } from 'src/modules/core/iam/roles/entities/roles.entity';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_RIGHTS_KEY } from '../decorators/require-rights.decorator';
import { RightsEnforcementInterceptor } from './rights-enforcement.interceptor';

function makeContext(user: unknown): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as ExecutionContext;
}

function makeReflector(options: {
  isPublic?: boolean;
  requiredRights?: RightKey[];
}): Reflector {
  return {
    getAllAndOverride: jest.fn((key: unknown) => {
      if (key === IS_PUBLIC_KEY) {
        return options.isPublic ?? false;
      }
      if (key === REQUIRE_RIGHTS_KEY) {
        return options.requiredRights;
      }
      return undefined;
    }),
  } as unknown as Reflector;
}

function makeNext(): CallHandler {
  return { handle: jest.fn(() => of('ok')) };
}

describe('RightsEnforcementInterceptor', () => {
  const required: RightKey[] = ['staff.users.create'];

  it('allows public routes', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ isPublic: true, requiredRights: required }),
    );
    interceptor.intercept(makeContext(null), makeNext()).subscribe({
      next: value => {
        expect(value).toBe('ok');
        done();
      },
    });
  });

  it('allows when no rights are required', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: undefined }),
    );
    interceptor.intercept(makeContext({}), makeNext()).subscribe({
      next: value => {
        expect(value).toBe('ok');
        done();
      },
    });
  });

  it('throws when user is missing', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    expect(() =>
      interceptor.intercept(makeContext(undefined), makeNext()),
    ).toThrow(new ForbiddenException('Authenticated user required.'));
  });

  it('bypasses checks for Root role as JWT string (pre-enrichment)', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    interceptor
      .intercept(
        makeContext({ authType: 'jwt', role: ROLE_NAMES.ROOT }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('bypasses checks for Admin role entity', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    interceptor
      .intercept(
        makeContext({
          role: { name: ROLE_NAMES.ADMIN, rights: [] },
        }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('allows when role has required rights loaded from DB', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    interceptor
      .intercept(
        makeContext({
          role: {
            name: 'Custom',
            rights: ['staff.users.create', 'staff.users.list'],
          },
        }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('denies when role lacks required rights', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: {
            name: 'Viewer',
            rights: ['staff.users.list'],
          },
        }),
        makeNext(),
      ),
    ).toThrow(
      new ForbiddenException('Missing required rights: staff.users.create'),
    );
  });

  it('denies JWT-shaped user without privilege when rights are empty', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          authType: 'jwt',
          role: { name: 'Viewer', rights: [] },
        }),
        makeNext(),
      ),
    ).toThrow(ForbiddenException);
  });

  it('bypasses Admin role as JWT string with empty rights array', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['staff.roles.delete'] }),
    );
    interceptor
      .intercept(
        makeContext({ authType: 'jwt', role: ROLE_NAMES.ADMIN }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('does not treat lookalike role names as privileged', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: { name: 'RootAdmin', rights: ['staff.users.list'] },
        }),
        makeNext(),
      ),
    ).toThrow(ForbiddenException);
  });

  it('requires all listed rights when multiple are required', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({
        requiredRights: ['staff.users.create', 'staff.users.delete'],
      }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: {
            name: 'Partial',
            rights: ['staff.users.create'],
          },
        }),
        makeNext(),
      ),
    ).toThrow(/staff.users.delete/);
  });

  it('allows wildcard staff.* to satisfy staff.users.create', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    interceptor
      .intercept(
        makeContext({
          role: { name: 'WildcardStaff', rights: ['staff.*'] },
        }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('denies when role relation is missing', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: required }),
    );
    expect(() =>
      interceptor.intercept(makeContext({ id: 1, role: null }), makeNext()),
    ).toThrow(ForbiddenException);
  });

  it('denies operator role with only list rights', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['facilities.infrastructure.delete'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: {
            name: 'Operator',
            rights: ['staff.users.list', 'hotel.checkin.create'],
          },
        }),
        makeNext(),
      ),
    ).toThrow(/facilities.infrastructure.delete/);
  });

  it('denies staff.users.* for staff.roles.create', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['staff.roles.create'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: { name: 'StaffUsersOnly', rights: ['staff.users.*'] },
        }),
        makeNext(),
      ),
    ).toThrow(/staff.roles.create/);
  });

  it('denies staff.users.* for facilities.infrastructure.create', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['facilities.infrastructure.create'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({
          role: { name: 'StaffUsersOnly', rights: ['staff.users.*'] },
        }),
        makeNext(),
      ),
    ).toThrow(/facilities.infrastructure.create/);
  });

  it('allows Root for observability.httpLogs.list', done => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['observability.httpLogs.list'] }),
    );
    interceptor
      .intercept(
        makeContext({ role: { name: ROLE_NAMES.ROOT, rights: ['*'] } }),
        makeNext(),
      )
      .subscribe({
        next: value => {
          expect(value).toBe('ok');
          done();
        },
      });
  });

  it('denies Admin privileged bypass for observability.httpLogs.list', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['observability.httpLogs.list'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({ role: { name: ROLE_NAMES.ADMIN, rights: ['*'] } }),
        makeNext(),
      ),
    ).toThrow(/This action is restricted to the root role/i);
  });

  it('denies Admin privileged bypass for debugTools.omnilock.list', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['debugTools.omnilock.list'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({ role: { name: ROLE_NAMES.ADMIN, rights: ['*'] } }),
        makeNext(),
      ),
    ).toThrow(/This action is restricted to the root role/i);
  });

  it('denies wildcard role for observability.httpLogs.list', () => {
    const interceptor = new RightsEnforcementInterceptor(
      makeReflector({ requiredRights: ['observability.httpLogs.list'] }),
    );
    expect(() =>
      interceptor.intercept(
        makeContext({ role: { name: 'Custom', rights: ['*'] } }),
        makeNext(),
      ),
    ).toThrow(/This action is restricted to the root role/i);
  });
});
