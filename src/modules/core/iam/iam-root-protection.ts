import { ForbiddenException } from '@nestjs/common';

import { ROLE_NAMES } from './roles/entities/roles.entity';

function normalizeRoleName(name: string | null | undefined): string {
  return (name ?? '').trim().toUpperCase();
}

export function isRootRoleName(name: string | null | undefined): boolean {
  if (!name?.trim()) {
    return false;
  }

  return normalizeRoleName(name) === ROLE_NAMES.ROOT.toUpperCase();
}

export function isAdminRoleName(name: string | null | undefined): boolean {
  if (!name?.trim()) {
    return false;
  }

  return normalizeRoleName(name) === ROLE_NAMES.ADMIN.toUpperCase();
}

export function assertProtectedRoleNotMutable(
  role: { name?: string | null },
  action: 'update' | 'delete',
): void {
  if (isRootRoleName(role.name)) {
    throw new ForbiddenException(
      action === 'delete'
        ? 'The root role cannot be deleted.'
        : 'The root role cannot be updated.',
    );
  }

  if (isAdminRoleName(role.name)) {
    throw new ForbiddenException(
      action === 'delete'
        ? 'The admin role cannot be deleted.'
        : 'The admin role cannot be updated.',
    );
  }
}

export function assertRootUserNotMutable(
  user: { role?: { name?: string | null } | null },
  action: 'update' | 'delete',
): void {
  if (!isRootRoleName(user.role?.name)) {
    return;
  }

  throw new ForbiddenException(
    action === 'delete'
      ? 'The root user cannot be deleted.'
      : 'The root user cannot be updated.',
  );
}

export function assertAdminUserNotDeletable(user: {
  role?: { name?: string | null } | null;
}): void {
  if (!isAdminRoleName(user.role?.name)) {
    return;
  }

  throw new ForbiddenException('The admin user cannot be deleted.');
}
