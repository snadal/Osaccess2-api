import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Method } from '../../entities/method.entity';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetMethodListDto } from './get-method-list.dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetMethodListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getMethodListDto: GetMethodListDto,
  ): Promise<{ data: Method[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE
      const {
        ids,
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
      } = getMethodListDto;

      // REPOSITORY
      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // QUERY BUILDER
      const queryBuilder = methodRepository.createQueryBuilder('Method');

      // FILTERS
      if (ids?.length > 0) {
        queryBuilder.andWhere('Method.id IN (:...ids)', { ids });
      }

      if (types?.length > 0) {
        queryBuilder.andWhere('Method.type IN (:...types)', { types });
      }

      if (isActive) {
        queryBuilder.andWhere('Method.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER
      if (createdAtStart) {
        queryBuilder.andWhere('Method.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Method.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Method.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Method.id')) {
          queryBuilder.addSelect('Method.id');
        }

        if (
          !selectedFields.includes(`Method.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Method.${sort}`);
        }
      } else {
        queryBuilder.select('Method');
      }

      // RELATIONS
      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Method.${relation}`, relation);
        }
      }

      // SORTING
      queryBuilder.orderBy(`Method.${sort}`, order);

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

      // EXECUTION
      const [data, total] = await queryBuilder.getManyAndCount();

      // OUTPUT VALIDATION
      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));

        if (missingIds.length > 0) {
          throw new NotFoundException(
            `Some methods were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested. `,
          );
        }
      }

      // RESPONSE
      return {
        data,
        pagination: {
          resource: 'method',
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
