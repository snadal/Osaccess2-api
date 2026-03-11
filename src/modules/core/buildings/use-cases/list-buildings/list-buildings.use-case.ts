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

import {
  Building,
  BUILDING_ENTITY_INCLUDE_ENUM,
} from '../../entities/building.entity';
import { ListBuildingsDto } from './list-buildings.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListBuildingsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listBuildingsDto: ListBuildingsDto,
  ): Promise<CommonListResponseDto<Building>> {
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
    } = listBuildingsDto;

    // REPOSITORY

    const buildingRepository: Repository<Building> =
      await this.repositoryService.getRepository(Building);

    // BUILD QUERY

    const queryBuilder = buildingRepository.createQueryBuilder('building');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('building.id IN (:...ids)', { ids });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'building',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: buildingRepository,
      alias: 'building',
      fields,
    });

    // INCLUDE RELATIONS (excluding floors - will be handled separately with filters)

    const relationsWithoutFloors = includeRelations?.filter(
      relation => relation !== BUILDING_ENTITY_INCLUDE_ENUM.FLOORS,
    );

    if (relationsWithoutFloors && relationsWithoutFloors.length > 0) {
      RepositoryUtils.applyRelations({
        queryBuilder,
        repository: buildingRepository,
        alias: 'building',
        relations: relationsWithoutFloors,
      });
    }

    // INCLUDE FLOORS RELATION WITH ACTIVE FILTER

    if (includeRelations?.includes(BUILDING_ENTITY_INCLUDE_ENUM.FLOORS)) {
      if (includeDeleted !== true) {
        // Only load active floors
        queryBuilder.leftJoinAndSelect(
          'building.floors',
          'floors',
          'floors.isActive = :floorsActive',
          { floorsActive: true },
        );
      } else {
        // Include all floors (active and inactive)
        queryBuilder.leftJoinAndSelect('building.floors', 'floors');
      }
    }

    // NESTED CHILDREN RELATIONS

    if (
      includeNestedChildren &&
      includeRelations?.includes(BUILDING_ENTITY_INCLUDE_ENUM.FLOORS)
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
      repository: buildingRepository,
      alias: 'building',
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

    const [buildings, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Building>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION

    if (ids?.length > 0) {
      const foundIds = buildings.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some buildings were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<Building>({
      data: buildings,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
