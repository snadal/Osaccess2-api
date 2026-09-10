import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { BUILDING_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { FLOOR_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.use-case';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ReconcileLockSlotLockRelationUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/reconcile-lock-slot-lock-relation/reconcile-lock-slot-lock-relation.use-case';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListLockSlotsDto } from './list-lock-slots.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListLockSlotsUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly reconcileLockSlotLockRelationUseCase: ReconcileLockSlotLockRelationUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listLockSlotsDto: ListLockSlotsDto,
  ): Promise<CommonListResponseDto<LockSlot>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      lockIds,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      includeDeleted,
      fields,
      includeRelations,
      checkLockRelation,
      includeNestedParents,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listLockSlotsDto;

    // RESOLVE INFRASTRUCTURE FILTERS TO SUBSPACE IDs

    let allFloorIds: number[] = [];

    // Get floor IDs from building IDs
    if (buildingIds?.length > 0) {
      const buildingList = await this.listBuildingsUseCase.execute({
        ids: buildingIds,
        includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
        limit: 1000, // Get all floors from buildings
      });

      const floorIdsFromBuildings = buildingList.data.flatMap(
        building => building?.floors?.map(floor => floor.id) || [],
      );
      allFloorIds = [...allFloorIds, ...floorIdsFromBuildings];
    }

    // Merge provided floor IDs
    if (floorIds?.length > 0) {
      allFloorIds = [...allFloorIds, ...floorIds];
    }

    // Remove duplicates from floor IDs
    allFloorIds = [...new Set(allFloorIds)];

    // Get space IDs from floor IDs
    let allSpaceIds: number[] = [];
    if (allFloorIds.length > 0) {
      const floorList = await this.listFloorsUseCase.execute({
        ids: allFloorIds,
        includeRelations: [FLOOR_ENTITY_INCLUDE_ENUM.SPACES],
        limit: 1000, // Get all spaces from floors
      });

      allSpaceIds = floorList.data.flatMap(
        floor => floor?.spaces?.map(space => space.id) || [],
      );
    }

    // Merge provided space IDs
    if (spaceIds?.length > 0) {
      allSpaceIds = [...allSpaceIds, ...spaceIds];
    }

    // Remove duplicates from space IDs
    allSpaceIds = [...new Set(allSpaceIds)];

    // Resolve sub-space IDs from space IDs (direct list; avoids relying on nested space.subSpaces).
    let allSubSpaceIds: number[] = [];
    if (allSpaceIds.length > 0) {
      const subSpaceList = await this.listSubSpacesUseCase.execute({
        spaceIds: allSpaceIds,
        limit: 1000,
      });

      allSubSpaceIds = subSpaceList.data.map(subSpace => subSpace.id);
    }

    // Merge provided subspace IDs
    if (subSpaceIds?.length > 0) {
      allSubSpaceIds = [...allSubSpaceIds, ...subSpaceIds];
    }

    // Remove duplicates from subspace IDs
    allSubSpaceIds = [...new Set(allSubSpaceIds)];

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // BUILD QUERY

    const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('lockSlot.id IN (:...ids)', { ids });
    }

    if (lockIds?.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: lockSlotRepository,
        alias: 'lockSlot',
        relation: 'lock',
        ids: lockIds,
      });
    }

    // Apply infrastructure filters if any were provided
    if (allSubSpaceIds.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: lockSlotRepository,
        alias: 'lockSlot',
        relation: 'subSpace',
        ids: allSubSpaceIds,
      });
    } else if (
      buildingIds?.length > 0 ||
      floorIds?.length > 0 ||
      spaceIds?.length > 0 ||
      subSpaceIds?.length > 0
    ) {
      // If infrastructure filters were provided but no subspaces found, return empty result
      return buildListResponse<LockSlot>({
        data: [],
        total: 0,
        page,
        limit,
        sort,
        order,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'lockSlot',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      fields,
    });

    // Lock is OneToOne: deferred loadOne() does not hydrate lock columns
    // (externalId, macAddress, timezoneOffset) when nested parent joins are
    // present. Join it like GetLockSlot — UPSM needs those fields.
    const includesLockRelation = includeRelations?.includes(
      LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
    );
    const deferredRelations = (includeRelations ?? []).filter(
      relation => relation !== LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
    );

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      relations: deferredRelations,
      fields,
    });

    if (includesLockRelation) {
      queryBuilder.leftJoinAndSelect('lockSlot.lock', 'lock');
    }

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
      relations: deferredRelations,
    });

    if (includeNestedParents) {
      queryBuilder.leftJoinAndSelect('lockSlot.subSpace', 'subSpace');
      queryBuilder.leftJoinAndSelect('subSpace.space', 'space');
      queryBuilder.leftJoinAndSelect('space.floor', 'floor');
      queryBuilder.leftJoinAndSelect('floor.building', 'building');
    }

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: lockSlotRepository,
      alias: 'lockSlot',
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

    const [lockSlots, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<LockSlot>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION CASE IDS

    if (ids?.length > 0) {
      const foundIds = lockSlots.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some lock slots were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // CLEAR STALE LOCK RELATIONS (soft-deleted / missing / no externalId)

    await this.reconcileLockSlotLockRelationUseCase.execute({ lockSlots });

    // CHECK LOCK RELATION IF CHECK LOCK RELATION IS TRUE
    if (checkLockRelation) {
      // Simplemente si no tiene lockId, no tiene lock relation
      const lockSlotsWithoutRelation = lockSlots.filter(item => !item.lockId);
      if (lockSlotsWithoutRelation.length > 0) {
        throw new BadRequestException(
          `Some lock slots do not have lock relation. IDs: ${lockSlotsWithoutRelation.map(item => item.id).join(', ')}.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<LockSlot>({
      data: lockSlots,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
