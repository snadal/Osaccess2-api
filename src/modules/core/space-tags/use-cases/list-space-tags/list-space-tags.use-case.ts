import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SpaceTag } from '../../entities/space-tag.entity';
import { ListSpaceTagsDto } from './list-space-tags.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSpaceTagsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listSpaceTagsDto: ListSpaceTagsDto,
  ): Promise<CommonListResponseDto<SpaceTag>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      name,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSpaceTagsDto;

    // REPOSITORY

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    // BUILD QUERY

    const queryBuilder = spaceTagRepository.createQueryBuilder('spaceTag');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('spaceTag.id IN (:...ids)', { ids });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(spaceTag.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'spaceTag',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceTagRepository,
      alias: 'spaceTag',
      fields: fields as unknown as string[],
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceTagRepository,
      alias: 'spaceTag',
      relations: includeRelations as unknown as string[],
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: spaceTagRepository,
      alias: 'spaceTag',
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

    const [spaceTags, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<SpaceTag>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<SpaceTag>({
      data: spaceTags,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
