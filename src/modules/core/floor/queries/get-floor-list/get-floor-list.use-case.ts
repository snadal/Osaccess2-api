import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { GetFloorListDto } from 'src/modules/core/floor/queries/get-floor-list/get-floor-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetFloorListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getFloorListDto: GetFloorListDto,
  ): Promise<CommonListResponseDto<Floor>> {
    // INPUT DESTRUCTURE

    const {
      ids,
      name,
      fields,
      include,
      isActive,
      limit = 10,
      page = 1,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = getFloorListDto;

    // REPOSITORY

    const floorListRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // QUERY BUILDER

    const queryBuilder = floorListRepository.createQueryBuilder('Floor');

    // FILTERS
    if (ids?.length > 0) {
      queryBuilder.andWhere('Floor.id IN (:...ids)', { ids });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(Floor.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }
    if (isActive !== undefined) {
      queryBuilder.andWhere('Floor.isActive = :isActive', { isActive });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `Floor.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('Floor.id')) {
        queryBuilder.addSelect('Floor.id');
      }
      if (
        !selectedFields.includes(`Floor.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`Floor.${sort}`);
      }
    } else {
      queryBuilder.select('Floor');
    }

    // RELATIONS
    if (include && include.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`Floor.${relation}`, relation);
      }
    }

    // SORTING

    queryBuilder.orderBy(`Floor.${sort}`, 'ASC');

    // PAGINATION

    let skip = 0;
    let take: number;

    const noPagination = limit === 0 || limit === 1;
    const hasIds = Array.isArray(ids) && ids.length > 0;
    if (hasIds || noPagination) {
      take = hasIds ? ids.length : limit;
    } else {
      skip = (page - 1) * limit;
      take = limit;
    }

    queryBuilder.skip(skip).take(take);

    // EXECUTION

    const [data, total] = await queryBuilder.getManyAndCount();

    // OUTPUT VALIDATION
    if (ids?.length > 0) {
      const foundIds = data.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some floors were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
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
