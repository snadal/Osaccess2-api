import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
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

import { Zone, ZONE_ENTITY_INCLUDE_ENUM } from '../../entities/zone.entity';
import { ListZonesDto } from './list-zones.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListZonesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listZonesDto: ListZonesDto,
  ): Promise<CommonListResponseDto<Zone>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      includeDeleted,
      fields,
      includeRelations,
      includeNestedChildren,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listZonesDto;

    // REPOSITORY

    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // BUILD QUERY

    const queryBuilder = zoneRepository.createQueryBuilder('zone');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('zone.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'zone',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      fields,
    });

    // INCLUDE RELATIONS (excluding floors - will be handled separately with filters)

    const relationsWithoutFloors = includeRelations?.filter(
      relation => relation !== ZONE_ENTITY_INCLUDE_ENUM.FLOORS,
    );

    if (relationsWithoutFloors && relationsWithoutFloors.length > 0) {
      RepositoryUtils.applyRelations({
        queryBuilder,
        repository: zoneRepository,
        alias: 'zone',
        relations: relationsWithoutFloors,
      });
    }

    // INCLUDE FLOORS RELATION WITH ACTIVE FILTER

    if (includeRelations?.includes(ZONE_ENTITY_INCLUDE_ENUM.FLOORS)) {
      if (includeDeleted !== true) {
        // Only load active floors
        queryBuilder.leftJoinAndSelect(
          'zone.floors',
          'floors',
          'floors.isActive = :floorsActive',
          { floorsActive: true },
        );
      } else {
        // Include all floors (active and inactive)
        queryBuilder.leftJoinAndSelect('zone.floors', 'floors');
      }
    }

    // NESTED CHILDREN RELATIONS

    if (
      includeNestedChildren &&
      includeRelations?.includes(ZONE_ENTITY_INCLUDE_ENUM.FLOORS)
    ) {
      // Only load active nested children unless includeDeleted is true
      if (includeDeleted !== true) {
        queryBuilder
          .leftJoinAndSelect(
            'floors.spaces',
            'spaces',
            'spaces.isActive = :spacesActive',
            { spacesActive: true },
          )
          .leftJoinAndSelect(
            'spaces.subSpaces',
            'subSpaces',
            'subSpaces.isActive = :subSpacesActive',
            { subSpacesActive: true },
          )
          .leftJoinAndSelect(
            'subSpaces.lockSlots',
            'lockSlots',
            'lockSlots.isActive = :lockSlotsActive',
            { lockSlotsActive: true },
          )
          .leftJoinAndSelect('lockSlots.lock', 'lock');
      } else {
        // Include all records (active and inactive)
        queryBuilder
          .leftJoinAndSelect('floors.spaces', 'spaces')
          .leftJoinAndSelect('spaces.subSpaces', 'subSpaces')
          .leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots')
          .leftJoinAndSelect('lockSlots.lock', 'lock');
      }
    }

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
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

    const [zones, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Zone>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = zones.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some zones were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Zone>({
      data: zones,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
