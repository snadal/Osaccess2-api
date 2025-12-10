import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { CreateRoleDto } from './create-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class createRoleUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  async execute(
    createRoleDto: CreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const { name, userIds, ...rest } = createRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: roleRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdRoleModel = roleRepository.create({
      name,
      ...rest,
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
