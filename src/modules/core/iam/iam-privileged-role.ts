import { isAdminRoleName, isRootRoleName } from './iam-root-protection';

/** JWT carries `role` as a string; after UserValidationInterceptor it is a Role entity. */
export function resolveRoleName(
  role: string | { name?: string | null } | null | undefined,
): string | undefined {
  if (role === null || role === undefined) {
    return undefined;
  }

  if (typeof role === 'string') {
    return role;
  }

  return role.name ?? undefined;
}

/** Root and Admin bypass IAM rights checks (full access), except {@link requiresRootOnlyRights}. */
export function isPrivilegedRoleName(name: string | null | undefined): boolean {
  return isRootRoleName(name) || isAdminRoleName(name);
}
