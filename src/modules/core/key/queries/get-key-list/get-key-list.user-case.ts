import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Key } from '../../entities/key.entity';
import { GetKeyListDto } from './get-key-list.dto';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getKeyListDto: GetKeyListDto,
  ): Promise<{ data: Key[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE
      const {
        ids,
        isActive = true,
        fields,
        include,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getKeyListDto;

      // REPOSITORY

      const keyRepository: Repository<Key> =
        await this.repositoryService.getRepository(Key);

      // QUERY BUILDER

      const queryBuilder = keyRepository.createQueryBuilder('Key');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Key.id IN (:...ids)', { ids });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('Key.isActive = :isActive', { isActive });
      }

      // DATE RANGE FILTER

      if (createdAtStart) {
        queryBuilder.andWhere('Key.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }
      if (createdAtEnd) {
        queryBuilder.andWhere('Key.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Key.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Key.id')) {
          queryBuilder.addSelect('Key.id');
        }

        if (
          !selectedFields.includes(`Key.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Key.${sort}`);
        }
      } else {
        queryBuilder.select('Key');
      }

      // RELATIONS

      if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Key.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Key.${sort}`, order);

      // PAGINATION

      let skip = 0;
      let take: number;

      const noPagination = limit === 0 || limit === -1;
      const hasIds = Array.isArray(ids) && ids.length > 0;

      if (hasIds || noPagination) {
        take = hasIds ? ids.length : limit;
      } else {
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
            `Some keys were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
          );
        }
      }

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'key',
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
