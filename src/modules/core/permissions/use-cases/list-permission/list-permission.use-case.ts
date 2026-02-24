import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { ListPermissionDto } from './list-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listPermissionDto: ListPermissionDto,
  ): Promise<CommonListResponseDto<Permission>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      fields,
      include,
      extensions,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listPermissionDto;

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // BUILD QUERY

    const queryBuilder = permissionRepository.createQueryBuilder('permission');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('permission.id IN (:...ids)', { ids });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('permission.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'permission',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: permissionRepository,
      alias: 'permission',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: permissionRepository,
      alias: 'permission',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: permissionRepository,
      alias: 'permission',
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

    const [permissions, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Permission>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<Permission>({
      data: permissions,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
