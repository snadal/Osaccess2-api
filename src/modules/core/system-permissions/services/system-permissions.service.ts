import { Injectable } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../entities/system-permission.entity';
import { PermissionCode } from '../permission.types';

/**
 * System Permissions Service
 *
 * Service for checking permissions based on role and permission codes.
 * Uses the system_permissions table which stores permissions in a matrix format.
 */
@Injectable()
export class SystemPermissionsService {
  constructor(private readonly repositoryService: RepositoryService) {}

  /**
   * Check if a role has the required permissions
   *
   * @param role - The role to check
   * @param permissions - Array of permission codes to check
   * @returns Promise<boolean> - true if role has all required permissions
   */
  async hasPermissions(
    role: string,
    permissions: PermissionCode[],
  ): Promise<boolean> {
    if (!permissions || permissions.length === 0) {
      return true;
    }

    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    const row = await systemPermissionRepository.findOne({
      where: { role, isActive: true },
    });

    if (!row) {
      return false;
    }

    // Map permission codes to entity properties
    const permissionMap: Record<PermissionCode, boolean> = {
      'users.list': row.usersList,
      'users.create': row.usersCreate,
      'users.update': row.usersUpdate,
      'users.delete': row.usersDelete,
      'floor.list': row.floorList,
      'floor.create': row.floorCreate,
      'floor.update': row.floorUpdate,
      'floor.delete': row.floorDelete,
      'system-permissions.list': row.systemPermissionsList,
      'system-permissions.create': row.systemPermissionsCreate,
      'system-permissions.update': row.systemPermissionsUpdate,
      'system-permissions.delete': row.systemPermissionsDelete,
    };

    // Check if all required permissions are granted
    return permissions.every(code => permissionMap[code] === true);
  }
}

