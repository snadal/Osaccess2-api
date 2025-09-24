import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Space } from '../../entities/space.entity';
import { GetSpaceListDto } from './get-space-list.dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSpaceListDto: GetSpaceListDto,
  ): Promise<{ data: Space[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        types,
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
      } = getSpaceListDto;

      // REPOSITORY

      const SpaceListRepository: Repository<Space> =
        await this.repositoryService.getRepository(Space);

      // QUERY BUILDER

      const queryBuilder = SpaceListRepository.createQueryBuilder('Space');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Space.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Space.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Space.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Space.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Space.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Space.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Space.id')) {
          queryBuilder.addSelect('Space.id');
        }

        if (
          !selectedFields.includes(`Space.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Space.${sort}`);
        }
      } else {
        queryBuilder.select('Space');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Space.${relation}`, relation);
        }
      }

      if (
        includeNestedChildren &&
        include?.includes(SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES)
      ) {
        queryBuilder.leftJoinAndSelect('subSpaces.lockSlots', 'lockSlots');
        queryBuilder.leftJoinAndSelect('lockSlots.keys', 'keys');
      }

      // SORTING

      queryBuilder.orderBy(`Space.${sort}`, order);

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

      // VALIDATION CASE IDS

      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));
        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some spaces were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
          );
        }
      }

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'space',
          total,
          page,
          limit,
          lastPage: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
