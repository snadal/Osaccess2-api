import { Injectable, NotFoundException, Scope } from '@nestjs/common';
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
import { ObjectLiteral, Repository } from 'typeorm';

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
