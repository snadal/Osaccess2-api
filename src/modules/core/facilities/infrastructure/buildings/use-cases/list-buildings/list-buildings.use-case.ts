import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { ObjectLiteral, Repository } from 'typeorm';

import {
  Building,
  BUILDING_ENTITY_INCLUDE_ENUM,
} from '../../entities/building.entity';
import { ListBuildingsDto } from './list-buildings.dto';

type ActiveFilterable = { isActive?: boolean | null };

function keepOnlyActive<T extends ActiveFilterable>(items: T[] | undefined): T[] {
  return (items ?? []).filter(item => item.isActive === true);
}

async function loadRelationForParents<T extends ObjectLiteral, P extends ObjectLiteral>(
  repository: Repository<T>,
  relation: string,
  parents: P[],
): Promise<void> {
  if (parents.length === 0) {
    return;
  }

  await repository
    .createQueryBuilder()
    .relation(repository.target, relation)
    .of(parents)
    .loadMany();
}

@Injectable({ scope: Scope.REQUEST })
export class ListBuildingsUseCase {
  constructor(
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

    const includeActiveOnly = includeDeleted !== true;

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

    // INCLUDE RELATIONS (deferred — no list-query joins; avoids ambiguous FK columns)

    if (includeRelations && includeRelations.length > 0) {
      RepositoryUtils.applyRelations({
        queryBuilder,
        repository: buildingRepository,
        alias: 'building',
        relations: includeRelations,
      });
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

    if (includeRelations?.includes(BUILDING_ENTITY_INCLUDE_ENUM.FLOORS)) {
      if (includeActiveOnly) {
        for (const building of buildings) {
          building.floors = keepOnlyActive(building.floors);
        }
      }

      if (includeNestedChildren) {
        await this.loadNestedInfrastructureChildren(
          buildings,
          includeActiveOnly,
        );
      }
    }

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

  /**
   * Deep infrastructure tree without join-based list queries (PostgreSQL ambiguous FK columns).
   */
  private async loadNestedInfrastructureChildren(
    buildings: Building[],
    includeActiveOnly: boolean,
  ): Promise<void> {
    const floors = buildings.flatMap(building => building.floors ?? []);
    if (floors.length === 0) {
      return;
    }

    const floorRepository =
      await this.repositoryService.getRepository(Floor);
    const spaceRepository =
      await this.repositoryService.getRepository(Space);
    const subSpaceRepository =
      await this.repositoryService.getRepository(SubSpace);
    const lockSlotRepository =
      await this.repositoryService.getRepository(LockSlot);

    await loadRelationForParents(floorRepository, 'spaces', floors);

    if (includeActiveOnly) {
      for (const floor of floors) {
        floor.spaces = keepOnlyActive(floor.spaces);
      }
    }

    const spaces = floors.flatMap(floor => floor.spaces ?? []);
    if (spaces.length === 0) {
      return;
    }

    await loadRelationForParents(spaceRepository, 'subSpaces', spaces);

    if (includeActiveOnly) {
      for (const space of spaces) {
        space.subSpaces = keepOnlyActive(space.subSpaces);
      }
    }

    const subSpaces = spaces.flatMap(space => space.subSpaces ?? []);
    if (subSpaces.length === 0) {
      return;
    }

    await loadRelationForParents(subSpaceRepository, 'lockSlots', subSpaces);

    if (includeActiveOnly) {
      for (const subSpace of subSpaces) {
        subSpace.lockSlots = keepOnlyActive(subSpace.lockSlots);
      }
    }

    const lockSlots = subSpaces.flatMap(subSpace => subSpace.lockSlots ?? []);
    if (lockSlots.length === 0) {
      return;
    }

    await lockSlotRepository
      .createQueryBuilder()
      .relation(lockSlotRepository.target, 'lock')
      .of(lockSlots)
      .loadOne();
  }
}
