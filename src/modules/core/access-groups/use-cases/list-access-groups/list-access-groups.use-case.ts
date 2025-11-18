import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { ListAccessGroupsDto } from './list-access-groups.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessGroupsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listAccessGroupsDto: ListAccessGroupsDto,
  ): Promise<CommonListResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessGroupsDto;

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // BUILD QUERY

    const queryBuilder =
      accessGroupRepository.createQueryBuilder('accessGroup');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('accessGroup.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessGroup',
      includeDeleted,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessGroupRepository,
      alias: 'accessGroup',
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

    const [accessGroups, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessGroup>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<AccessGroup>({
      data: accessGroups,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}

