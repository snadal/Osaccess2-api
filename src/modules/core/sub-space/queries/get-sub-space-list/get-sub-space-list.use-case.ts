import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { GetSubSpaceListDto } from './get-sub-space-list.dto';
import { SubSpace } from '../../entities/sub-space.entity';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSubSpaceListDto: GetSubSpaceListDto,
  ): Promise<{ data: SubSpace[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        spaceIds,
        types,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getSubSpaceListDto;

      // REPOSITORY

      const subSpaceListRepository: Repository<SubSpace> =
        await this.repositoryService.getRepository(SubSpace);

      // QUERY BUILDER

      const queryBuilder =
        subSpaceListRepository.createQueryBuilder('SubSpace');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('SubSpace.id IN (:...ids)', { ids });
      }

      if (spaceIds?.length > 0) {
        queryBuilder.andWhere('SubSpace.spaceId IN (:...spaceIds)', {
          spaceIds,
        });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('SubSpace.type IN (:...types)', { types });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('SubSpace.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('SubSpace.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('SubSpace.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `SubSpace.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('SubSpace.id')) {
          queryBuilder.addSelect('SubSpace.id');
        }

        if (
          !selectedFields.includes(`SubSpace.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`SubSpace.${sort}`);
        }
      } else {
        queryBuilder.select('SubSpace');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`SubSpace.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`SubSpace.${sort}`, order);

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
            `Some subSpaces were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
          );
        }
      }

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'subSpace',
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
