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

import { User } from '../../entities/user.entity';
import {
  applyUserRelations,
  USER_QUERY_ALIAS,
} from '../../utils/apply-user-relations';
import { ListUsersDto } from './list-users.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListUsersUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listUsersDto: ListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      roles,
      extensions,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
      search,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listUsersDto;

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY

    const queryBuilder = userRepository.createQueryBuilder(USER_QUERY_ALIAS);

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere(`${USER_QUERY_ALIAS}.id IN (:...ids)`, { ids });
    }

    if (roles?.length > 0) {
      // Filter by role relation (not @RelationId virtual property)
      queryBuilder.andWhere(`${USER_QUERY_ALIAS}.role IN (:...roleIds)`, {
        roleIds: roles,
      });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere(
        `${USER_QUERY_ALIAS}.extension IN (:...extensions)`,
        {
          extensions,
        },
      );
    }

    if (search?.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere(
        `(LOWER(${USER_QUERY_ALIAS}.name) LIKE :q OR LOWER(${USER_QUERY_ALIAS}.email) LIKE :q OR LOWER(${USER_QUERY_ALIAS}.phoneNumber) LIKE :q)`,
        { q },
      );
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: USER_QUERY_ALIAS,
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: userRepository,
      alias: USER_QUERY_ALIAS,
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['password']; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: userRepository,
        alias: USER_QUERY_ALIAS,
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    applyUserRelations({
      queryBuilder,
      repository: userRepository,
      alias: USER_QUERY_ALIAS,
      includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: userRepository,
      alias: USER_QUERY_ALIAS,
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

    const [users, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<User>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<User>({
      data: users,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
