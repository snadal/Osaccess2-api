import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { ListRolesDto } from './list-roles.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListRolesUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listRolesDto: ListRolesDto,
  ): Promise<CommonListResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      names,
      extensions,
      includeDeleted,
      fields,
      includeRelations,
      search,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listRolesDto;

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // BUILD QUERY

    const queryBuilder = roleRepository.createQueryBuilder('role');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('role.id IN (:...ids)', { ids });
    }

    if (names?.length > 0) {
      queryBuilder.andWhere('role.name IN (:...names)', { names });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('role.extension IN (:...extensions)', {
        extensions,
      });
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere('LOWER(role.name) LIKE :q', { q });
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

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: roleRepository,
      alias: 'role',
      sort,
      order,
    });

    // PAGINATION

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION

    const [roles, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Role>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Role>({
      data: roles,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
