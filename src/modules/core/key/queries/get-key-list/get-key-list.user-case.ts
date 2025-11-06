import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { GetKeyListDto } from 'src/modules/core/key/queries/get-key-list/get-key-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';
import { buildListResponse } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetKeyListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getKeyListDto: GetKeyListDto,
  ): Promise<CommonListResponseDto<Key>> {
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

    return buildListResponse({
      data,
      total,
      page,
      limit,
      sort: COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order: COMMON_PAGINATION_ORDER_ENUM.ASC,
    });
  }
}
