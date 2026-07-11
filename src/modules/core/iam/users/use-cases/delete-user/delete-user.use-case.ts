import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  assertDeletableUserRole,
  resolveUserRoleName,
} from 'src/modules/core/iam/iam-root-protection';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User, USER_ENTITY_INCLUDE_ENUM } from '../../entities/user.entity';
import { GetUserUseCase } from '../get-user/get-user.use-case';
import { DeleteUserDto } from './delete-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    //private readonly deleteAccessPolicyUseCase: DeleteAccessPolicyUseCase,
  ) {}

  async execute(
    deleteUserDto: DeleteUserDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteUserDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // FIND EXISTING MODEL (only active users, with role to check root)

    let existingUser: User = null;

    const existingUserResponse = await this.getUserUseCase.execute({
      id,
      includeRelations: [
        USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
        USER_ENTITY_INCLUDE_ENUM.ROLE,
      ],
    });
    existingUser = existingUserResponse.data;

    if (!existingUser) {
      throw new NotFoundException(`User with id ${id} not found.`);
    }

    let resolvedRole: { name?: string | null } | null =
      existingUser.role ?? null;
    if (!existingUser.role?.name && existingUser.roleId !== null) {
      const roleResponse = await this.getRoleUseCase.execute({
        id: existingUser.roleId,
      });
      resolvedRole = roleResponse.data ?? null;
    }

    const roleName = resolveUserRoleName(existingUser, resolvedRole);
    assertDeletableUserRole(roleName);

    // SOFT DELETE USER'S ACCESS_POLICIES

    const userAccessPolicies = existingUser.ownedAccessPolicies?.filter(
      accessPolicy => accessPolicy.isActive !== false,
    );

    for (const _accessPolicy of userAccessPolicies) {
      //await this.deleteAccessPolicyUseCase.execute({ id: accessPolicy.id });
    }

    // SOFT DELETE MODEL

    existingUser.isActive = false;
    existingUser.deletedAt = new Date();
    existingUser.role = null;
    existingUser.accessProfile = null;
    await RepositoryUtils.save({
      repository: userRepository,
      entity: existingUser,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'User deleted successfully' } };
  }
}
