import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { GetRoleDto } from './get-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetRoleUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getRoleDto: GetRoleDto,
  ): Promise<CommonSingleResponseDto<Role & { users?: User[] }>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations, includeUsers } =
      getRoleDto;

    // INPUT VALIDATION

    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // BUILD QUERY

    const queryBuilder = roleRepository.createQueryBuilder('role');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('role.id = :id', { id });
    } else if (name) {
      queryBuilder.where('role.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'role',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: roleRepository,
      alias: 'role',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: roleRepository,
      alias: 'role',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const role = await RepositoryUtils.getEntityByQueryBuilder<Role>({
      queryBuilder,
      logger: this.logger,
    });

    if (!role) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Role with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // INCLUDE USERS BY ROLE
    // Query users that have this role using the roleId relation
    let users: User[] = [];
    if (includeUsers) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const userQueryBuilder = userRepository.createQueryBuilder('user');

      // Filter by role relation (not @RelationId virtual property)
      userQueryBuilder.where('user.role = :roleId', { roleId: role.id });

      // Apply active filter if needed
      RepositoryUtils.applyActiveFilter({
        queryBuilder: userQueryBuilder,
        alias: 'user',
        includeDeleted,
      });

      users = await userQueryBuilder.getMany();
    }

    // RESPONSE

    const responseData = includeUsers ? { ...role, users } : role;
    return { data: responseData };
  }
}
