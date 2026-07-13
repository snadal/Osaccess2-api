import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import {
  Space,
  SPACE_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesDto } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.dto';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { In, ObjectLiteral, Repository } from 'typeorm';

async function loadRelationForParents<
  T extends ObjectLiteral,
  P extends ObjectLiteral,
>(repository: Repository<T>, relation: string, parents: P[]): Promise<void> {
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
export class ListSpacesUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listSpacesDto: ListSpacesDto,
  ): Promise<CommonListResponseDto<Space>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      floorIds,
      types,
      includeDeleted,
      fields,
      includeRelations,
      includeNestedChildren,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listSpacesDto;

    // REPOSITORY
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // BUILD QUERY
    const queryBuilder = spaceRepository.createQueryBuilder('space');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('space.id IN (:...ids)', { ids });
    }

    if (floorIds?.length > 0) {
      RepositoryUtils.applyManyToOneIdFilter({
        queryBuilder,
        repository: spaceRepository,
        alias: 'space',
        relation: 'floor',
        ids: floorIds,
      });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('space.type IN (:...types)', { types });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'space',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
      fields,
    });

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
      relations: includeRelations,
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
      relations: includeRelations,
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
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
    const [spaces, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Space>({
        queryBuilder,
        logger: this.logger,
      });

    await this.loadFloorsAndBuildingsForSpaces(spaces);

    if (
      includeNestedChildren &&
      includeRelations?.includes(SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES)
    ) {
      await this.loadNestedSpaceChildren(spaces);
    }

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = spaces.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some spaces were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE
    return buildListResponse<Space>({
      data: spaces,
      total,
      page,
      limit,
      sort,
      order,
    });
  }

  private async loadFloorsAndBuildingsForSpaces(
    spaces: Space[],
  ): Promise<void> {
    // List UIs need floor + building labels; batch-load from floorId instead of relying
    // on includeRelations query params (clients may omit them).
    if (spaces.length === 0) {
      return;
    }

    const floorIds = [
      ...new Set(
        spaces
          .map(space => space.floorId ?? space.floor?.id)
          .filter((id): id is number => id !== null && id !== undefined),
      ),
    ];

    if (floorIds.length === 0) {
      return;
    }

    const floorRepository = await this.repositoryService.getRepository(Floor);
    const floors = await floorRepository.findBy({ id: In(floorIds) });
    const floorsById = new Map(floors.map(floor => [floor.id, floor]));

    for (const space of spaces) {
      const floorId = space.floorId ?? space.floor?.id;
      if (floorId !== null && floorId !== undefined) {
        space.floor = floorsById.get(floorId) ?? space.floor;
      }
    }

    await this.loadBuildingsForSpaceFloors(spaces);
  }

  private async loadBuildingsForSpaceFloors(spaces: Space[]): Promise<void> {
    if (spaces.length === 0) {
      return;
    }

    const floors = [
      ...new Map(
        spaces
          .map(space => space.floor)
          .filter(
            (floor): floor is Floor => floor !== null && floor !== undefined,
          )
          .map(floor => [floor.id, floor]),
      ).values(),
    ];

    if (floors.length === 0) {
      return;
    }

    const buildingIds = [
      ...new Set(
        floors
          .map(floor => floor.buildingId ?? floor.building?.id)
          .filter((id): id is number => id !== null && id !== undefined),
      ),
    ];

    if (buildingIds.length === 0) {
      return;
    }

    const buildingRepository =
      await this.repositoryService.getRepository(Building);
    const buildings = await buildingRepository.findBy({ id: In(buildingIds) });
    const buildingsById = new Map(
      buildings.map(building => [building.id, building]),
    );

    for (const floor of floors) {
      const buildingId = floor.buildingId ?? floor.building?.id;
      if (buildingId !== null && buildingId !== undefined) {
        floor.building = buildingsById.get(buildingId) ?? floor.building;
      }
    }
  }

  private async loadNestedSpaceChildren(spaces: Space[]): Promise<void> {
    if (spaces.length === 0) {
      return;
    }

    const subSpaceRepository =
      await this.repositoryService.getRepository(SubSpace);
    const lockSlotRepository =
      await this.repositoryService.getRepository(LockSlot);

    const subSpaces = spaces.flatMap(space => space.subSpaces ?? []);
    if (subSpaces.length === 0) {
      return;
    }

    await loadRelationForParents(subSpaceRepository, 'lockSlots', subSpaces);

    const lockSlots = subSpaces.flatMap(subSpace => subSpace.lockSlots ?? []);
    if (lockSlots.length === 0) {
      return;
    }

    await loadRelationForParents(lockSlotRepository, 'keys', lockSlots);
  }
}
