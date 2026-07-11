import { ForbiddenException } from '@nestjs/common';

import { isPrivilegedRoleName } from './iam-privileged-role';
import {
  assertAdminUserNotDeletable,
  assertDeletableUserRole,
  assertProtectedRoleNotMutable,
  assertRootUserNotMutable,
  isAdminRoleName,
  isRootRoleName,
  resolveUserRoleName,
} from './iam-root-protection';
import { ROLE_NAMES } from './roles/entities/roles.entity';

describe('iam-root-protection', () => {
  describe('isRootRoleName', () => {
    it('matches canonical root role name case-insensitively', () => {
      expect(isRootRoleName(ROLE_NAMES.ROOT)).toBe(true);
      expect(isRootRoleName('root')).toBe(true);
      expect(isRootRoleName('ROOT')).toBe(true);
    });

    it('does not match other roles', () => {
      expect(isRootRoleName('Admin')).toBe(false);
      expect(isRootRoleName(null)).toBe(false);
    });
  });

  describe('isAdminRoleName', () => {
    it('matches admin case-insensitively', () => {
      expect(isAdminRoleName(ROLE_NAMES.ADMIN)).toBe(true);
      expect(isAdminRoleName('admin')).toBe(true);
    });
  });

  describe('system roles (via isPrivilegedRoleName)', () => {
    it('matches root and admin only', () => {
      expect(isPrivilegedRoleName(ROLE_NAMES.ROOT)).toBe(true);
      expect(isPrivilegedRoleName(ROLE_NAMES.ADMIN)).toBe(true);
      expect(isPrivilegedRoleName('Operator')).toBe(false);
    });
  });

  describe('assertProtectedRoleNotMutable', () => {
    it('throws ForbiddenException when updating root role', () => {
      expect(() =>
        assertProtectedRoleNotMutable({ name: ROLE_NAMES.ROOT }, 'update'),
      ).toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when deleting admin role', () => {
      expect(() =>
        assertProtectedRoleNotMutable({ name: 'admin' }, 'delete'),
      ).toThrow(/admin role cannot be deleted/i);
    });

    it('throws ForbiddenException when updating admin role', () => {
      expect(() =>
        assertProtectedRoleNotMutable({ name: ROLE_NAMES.ADMIN }, 'update'),
      ).toThrow(/admin role cannot be updated/i);
    });

    it('allows non-system roles', () => {
      expect(() =>
        assertProtectedRoleNotMutable({ name: 'Operator' }, 'update'),
      ).not.toThrow();
    });
  });

  describe('assertRootUserNotMutable', () => {
    it('throws ForbiddenException on delete when user has root role', () => {
      expect(() =>
        assertRootUserNotMutable({ role: { name: 'root' } }, 'delete'),
      ).toThrow(ForbiddenException);
    });

    it('throws ForbiddenException on update when user has root role', () => {
      expect(() =>
        assertRootUserNotMutable({ role: { name: ROLE_NAMES.ROOT } }, 'update'),
      ).toThrow(/root user cannot be updated/i);
    });

    it('allows admin user update', () => {
      expect(() =>
        assertRootUserNotMutable({ role: { name: 'Admin' } }, 'update'),
      ).not.toThrow();
    });
  });

  describe('assertAdminUserNotDeletable', () => {
    it('throws when user has admin role', () => {
      expect(() =>
        assertAdminUserNotDeletable({ role: { name: ROLE_NAMES.ADMIN } }),
      ).toThrow(/admin user cannot be deleted/i);
    });

    it('allows operator user delete guard to pass', () => {
      expect(() =>
        assertAdminUserNotDeletable({ role: { name: 'Operator' } }),
      ).not.toThrow();
    });
  });

  describe('resolveUserRoleName', () => {
    it('prefers loaded role relation over fallback lookup', () => {
      expect(
        resolveUserRoleName(
          { role: { name: 'Root' }, roleId: 2 },
          { name: 'Admin' },
        ),
      ).toBe('Root');
    });

    it('uses fallback role when relation is missing', () => {
      expect(
        resolveUserRoleName({ role: null, roleId: 2 }, { name: 'Root' }),
      ).toBe('Root');
    });
  });

  describe('assertDeletableUserRole', () => {
    it('blocks Root and Admin role names', () => {
      expect(() => assertDeletableUserRole('Root')).toThrow(ForbiddenException);
      expect(() => assertDeletableUserRole('Admin')).toThrow(
        ForbiddenException,
      );
      expect(() => assertDeletableUserRole('Operator')).not.toThrow();
    });
  });
});
