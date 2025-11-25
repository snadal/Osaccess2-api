/**
 * Permission Code Types
 *
 * Defines all available permission codes in the system.
 * Format: 'resource.action'
 *
 * Examples:
 * - 'users.list' - Permission to list users
 * - 'users.create' - Permission to create users
 * - 'floor.list' - Permission to list floors
 */

export type PermissionCode =
  | 'users.list'
  | 'users.create'
  | 'users.update'
  | 'users.delete'
  | 'floor.list'
  | 'floor.create'
  | 'floor.update'
  | 'floor.delete'
  | 'system-permissions.list'
  | 'system-permissions.create'
  | 'system-permissions.update'
  | 'system-permissions.delete';
  // Add more permissions as needed

