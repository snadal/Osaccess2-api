import { isPrivilegedRoleName, resolveRoleName } from './iam-privileged-role';
import { ROLE_NAMES } from './roles/entities/roles.entity';

describe('resolveRoleName', () => {
  it('reads name from JWT string or role entity', () => {
    expect(resolveRoleName('Root')).toBe('Root');
    expect(resolveRoleName({ name: ROLE_NAMES.ADMIN })).toBe(ROLE_NAMES.ADMIN);
  });
});

describe('isPrivilegedRoleName', () => {
  it('returns true for root and admin (case-insensitive)', () => {
    expect(isPrivilegedRoleName(ROLE_NAMES.ROOT)).toBe(true);
    expect(isPrivilegedRoleName(ROLE_NAMES.ADMIN)).toBe(true);
    expect(isPrivilegedRoleName('admin')).toBe(true);
    expect(isPrivilegedRoleName('ROOT')).toBe(true);
    expect(isPrivilegedRoleName(resolveRoleName('Root'))).toBe(true);
    expect(
      isPrivilegedRoleName(resolveRoleName({ name: ROLE_NAMES.ADMIN })),
    ).toBe(true);
  });

  it('returns false for other roles', () => {
    expect(isPrivilegedRoleName(ROLE_NAMES.OPERATOR)).toBe(false);
    expect(isPrivilegedRoleName(ROLE_NAMES.GUEST)).toBe(false);
    expect(isPrivilegedRoleName(null)).toBe(false);
    expect(isPrivilegedRoleName('')).toBe(false);
    expect(isPrivilegedRoleName('  ')).toBe(false);
    expect(isPrivilegedRoleName(resolveRoleName('Operator'))).toBe(false);
    expect(isPrivilegedRoleName('Rootster')).toBe(false);
    expect(isPrivilegedRoleName('Administrator')).toBe(false);
  });
});
