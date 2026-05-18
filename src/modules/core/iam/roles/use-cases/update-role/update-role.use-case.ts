import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { assertProtectedRoleNotMutable } from 'src/modules/core/iam/iam-root-protection';
import { normalizeRights } from 'src/modules/core/iam/rights/rights-catalog';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { GetRoleUseCase } from '../get-role/get-role.use-case';
import { UpdateRoleDto } from './update-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateRoleUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    updateRoleDto: UpdateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const { id, userIds, ...restUpdateData } = updateRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING ROLE

    let existingRole: Role;
    try {
      const response = await this.getRoleUseCase.execute({ id });
      existingRole = response.data;
    } catch (error) {
      this.logger.warn('PUT /roles', error.message);
      throw new NotFoundException(`Role not found.`);
    }

    assertProtectedRoleNotMutable(existingRole, 'update');

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(restUpdateData).length === 0 && userIds === undefined) {
      return {
        data: existingRole,
      };
    }

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // NAME CONFLICT VALIDATION (if name is being changed)
    // Case-insensitive duplicate check among all roles; exclude current role

    if (updateRoleDto.name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: roleRepository,
        value: updateRoleDto.name,
        fieldName: 'name',
        caseInsensitive: true,
        excludeId: id,
        idFieldName: 'id',
        logger: this.logger,
      });
    }

    // UPDATE

    const partialEntity = {
      ...restUpdateData,
      ...(restUpdateData.rights !== undefined
        ? { rights: normalizeRights(restUpdateData.rights) }
        : {}),
    };

    await RepositoryUtils.update({
      repository: roleRepository,
      criteria: id,
      partialEntity,
      operation: 'updating',
      logger: this.logger,
    });

    // HANDLE USERS ASSIGNMENT
    // Update each user's role field to match the role name (as enum value)
    // If userIds is provided, compare with current users and only update what changed
    if (userIds !== undefined) {
      // Get current users with this role
      const currentUsersResponse = await this.getRoleUseCase.execute({
        id: id,
        includeUsers: true,
      });
      const currentUsers = (currentUsersResponse.data as any).users || [];
      const currentUserIds = currentUsers.map((user: User) => user.id);
      const newUserIds = userIds || [];

      // Convert to Sets for efficient comparison
      const currentUserIdsSet = new Set(currentUserIds);
      const newUserIdsSet = new Set(newUserIds);

      // Find users to remove (in current but not in new)
      const usersToRemove = currentUserIds.filter(
        userId => !newUserIdsSet.has(userId),
      );

      // Find users to add (in new but not in current)
      const usersToAdd = newUserIds.filter(
        userId => !currentUserIdsSet.has(userId),
      );

      // Remove role from users that are no longer in the role
      if (usersToRemove.length > 0) {
        const usersToRemoveQuery = await this.listUsersUseCase.execute({
          ids: usersToRemove,
          limit: 1000,
        });

        for (const user of usersToRemoveQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            roleId: null,
          });
        }
      }

      // Add role to new users
      if (usersToAdd.length > 0) {
        const usersToAddQuery = await this.listUsersUseCase.execute({
          ids: usersToAdd,
          limit: 1000,
        });

        // Validate that all requested user IDs were found
        if (usersToAddQuery.data.length !== usersToAdd.length) {
          const foundUserIds = usersToAddQuery.data.map((u: User) => u.id);
          const missingUserIds = usersToAdd.filter(
            userId => !foundUserIds.includes(userId),
          );
          throw new NotFoundException(
            `Users with IDs [${missingUserIds.join(', ')}] not found.`,
          );
        }

        for (const user of usersToAddQuery.data) {
          await this.updateUserUseCase.execute({
            id: user.id,
            roleId: id,
          });
        }
      }
    }

    // GET UPDATED ROLE
    const updatedRoleResponse = await this.getRoleUseCase.execute({ id });
    const updated = updatedRoleResponse.data;

    // RESPONSE

    return { data: updated };
  }
}
