import { SetMetadata } from '@nestjs/common';
import { PermissionCode } from '../permission.types';

export const RIGHT_KEY = 'requiredPermissions';

export type RightArg = PermissionCode | PermissionCode[];

/**
 * @Right Decorator
 *
 * Used to specify required permissions for an endpoint.
 * Can accept a single permission or an array of permissions.
 *
 * @example
 * ```ts
 * @Right('users.list')
 * @Get('users')
 * findAll() {}
 *
 * @Right(['users.list', 'users.create'])
 * @Get('users/admin')
 * adminView() {}
 * ```
 */
export const Right = (permissions: RightArg) => {
  const permsArray = Array.isArray(permissions) ? permissions : [permissions];

  return SetMetadata(RIGHT_KEY, permsArray);
};

