import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { normalizeRights } from 'src/modules/core/iam/rights/rights-catalog';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/iam/users/use-cases/update-user/update-user.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { CreateRoleDto } from './create-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateRoleUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    createRoleDto: CreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const { name, userIds, rights, ...rest } = createRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    if (!rights?.length) {
      throw new BadRequestException('rights must be a non-empty array');
    }

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // CONFLICT VALIDATION (case-insensitive, considering all roles)

    await RepositoryUtils.checkConflictByFieldName({
      repository: roleRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      onlyActive: true,
      activeFieldName: 'isActive',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdRoleModel = roleRepository.create({
      name,
      ...rest,
      rights: normalizeRights(rights),
    });

    // SAVE NEW MODEL TO DATABASE

    const savedRole = await RepositoryUtils.save({
      repository: roleRepository,
      entity: createdRoleModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO ROLE
    // Update each user's roleId to point to this role
    if (userIds?.length > 0) {
      const usersQuery = await this.listUsersUseCase.execute({
        ids: userIds,
        limit: 1000, // Get all users
      });

      for (const user of usersQuery.data) {
        await this.updateUserUseCase.execute({
          id: user.id,
          roleId: savedRole.id,
        });
      }
    }

    // RESPONSE

    return { data: savedRole };
  }
}
