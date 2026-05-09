import { Injectable, Scope } from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListSpaceGroupsDto } from './list-space-groups.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSpaceGroupsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listSpaceGroupsDto: ListSpaceGroupsDto,
  ): Promise<CommonListResponseDto<SpaceGroup>> {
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
    } = listSpaceGroupsDto;

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // BUILD QUERY
    const queryBuilder = spaceGroupRepository.createQueryBuilder('spaceGroup');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('spaceGroup.id IN (:...ids)', { ids });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(spaceGroup.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'spaceGroup',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceGroupRepository,
      alias: 'spaceGroup',
      fields: fields as unknown as string[],
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceGroupRepository,
      alias: 'spaceGroup',
      relations: includeRelations as unknown as string[],
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: spaceGroupRepository,
      alias: 'spaceGroup',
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
    const [spaceGroups, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<SpaceGroup>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE
    return buildListResponse<SpaceGroup>({
      data: spaceGroups,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
