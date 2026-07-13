import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Floor } from '../../entities/floor.entity';
import { ListFloorsDto } from './list-floors.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListFloorsUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listFloorsDto: ListFloorsDto,
  ): Promise<CommonListResponseDto<Floor>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      buildingIds,
      name,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listFloorsDto;

    // REPOSITORY

    const floorRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // BUILD QUERY

    const queryBuilder = floorRepository.createQueryBuilder('floor');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('floor.id IN (:...ids)', { ids });
    }

    if (buildingIds?.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: floorRepository,
        alias: 'floor',
        relation: 'building',
        ids: buildingIds,
      });
    }

    if (name) {
      queryBuilder.andWhere('LOWER(floor.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'floor',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      fields,
    });

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      relations: includeRelations,
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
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

    const [floors, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Floor>({
        queryBuilder,
        logger: this.logger,
      });

    // OUTPUT VALIDATION

    if (ids?.length > 0) {
      const foundIds = floors.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some floors were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Floor>({
      data: floors,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
