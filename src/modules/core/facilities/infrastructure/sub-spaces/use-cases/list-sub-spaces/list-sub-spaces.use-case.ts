import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListSubSpacesDto } from './list-sub-spaces.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListSubSpacesUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listSubSpacesDto: ListSubSpacesDto,
  ): Promise<CommonListResponseDto<SubSpace>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      spaceIds,
      types,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSubSpacesDto;

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // BUILD QUERY

    const queryBuilder = subSpaceRepository.createQueryBuilder('subSpace');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('subSpace.id IN (:...ids)', { ids });
    }

    if (spaceIds?.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: subSpaceRepository,
        alias: 'subSpace',
        relation: 'space',
        ids: spaceIds,
      });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('subSpace.type IN (:...types)', { types });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'subSpace',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: subSpaceRepository,
      alias: 'subSpace',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: subSpaceRepository,
      alias: 'subSpace',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: subSpaceRepository,
      alias: 'subSpace',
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

    const [subSpaces, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<SubSpace>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION CASE IDS

    if (ids?.length > 0) {
      const foundIds = subSpaces.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some subSpaces were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<SubSpace>({
      data: subSpaces,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
