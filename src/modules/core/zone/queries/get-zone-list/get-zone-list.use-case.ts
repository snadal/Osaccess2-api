import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  ZONE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Zone } from 'src/modules/core/zone/entities/zone.entity';
import { GetZoneListDto } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils/build-list-response.util';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetZoneListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(
    getZoneListDto: GetZoneListDto,
  ): Promise<CommonListResponseDto<Zone>> {
    // INPUT DESTRUCTURE

    const {
      ids,
      isActive = true,
      fields,
      include,
      includeNestedChildren,
      createdAtStart,
      createdAtEnd,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
      limit = 10,
      page = 1,
    } = getZoneListDto;

    // REPOSITORY

    const ZoneListRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // QUERY BUILDER

    const queryBuilder = ZoneListRepository.createQueryBuilder('Zone');

    // FILTERS
    if (ids?.length > 0) {
      queryBuilder.andWhere('Zone.id IN (:...ids)', { ids });
    }
    if (isActive !== undefined) {
      queryBuilder.andWhere('Zone.isActive = :isActive', { isActive });
    }

    // DATE RANGE FILTER
    if (createdAtStart) {
      queryBuilder.andWhere('Zone.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }
    if (createdAtEnd) {
      queryBuilder.andWhere('Zone.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `Zone.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('Zone.id')) {
        queryBuilder.addSelect('Zone.id');
      }
      if (
        !selectedFields.includes(`Zone.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`Zone.${sort}`);
      }
    } else {
      queryBuilder.select('Zone');
    }

    // RELATIONS
    if (include?.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`Zone.${relation}`, relation);
      }
    }
    if (
      includeNestedChildren &&
      include?.includes(ZONE_ENTITY_INCLUDE_ENUM.FLOORS)
    ) {
      queryBuilder.leftJoinAndSelect('floors.spaces', 'spaces');
      queryBuilder.leftJoinAndSelect('spaces.subSpaces', 'subSpaces');
      queryBuilder.leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots');
    }

    // SORTING

    queryBuilder.orderBy(`Zone.${sort}`, order);

    // PAGINATION
    // If filtering by specific IDs, disable pagination to get all requested IDs
    let skip = 0;
    let take: number;

    const noPagination = limit === 0 || limit === -1;
    const hasIds = Array.isArray(ids) && ids.length > 0;
    if (hasIds || noPagination) {
      // No pagination
      take = hasIds ? ids.length : limit;
    } else {
      // With pagination
      skip = (page - 1) * limit;
      take = limit;
    }

    queryBuilder.skip(skip).take(take);

    // QUERY EXECUTION

    const [data, total] = await queryBuilder.getManyAndCount();

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = data.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some zones were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.}`,
        );
      }
    }

    // RESPONSE

    return buildListResponse({
      data,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
