import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { GetPermissionListDto } from 'src/modules/core/permission/queries/get-permission-list/get-permission-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getPermissionListDto: GetPermissionListDto,
  ): Promise<{ data: Permission[]; pagination: CommonPaginationResponseDto }> {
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
    } = getPermissionListDto;

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // QUERY BUILDER

    const queryBuilder = permissionRepository.createQueryBuilder('Permission');

    // FILTERS
    if (ids?.length > 0) {
      queryBuilder.andWhere('Permission.id IN (:...ids)', { ids });
    }
    if (isActive) {
      queryBuilder.andWhere('Permission.isActive = :isActive', { isActive });
    }

    // DATE RANGE FILTER
    if (createdAtStart) {
      queryBuilder.andWhere('Permission.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }
    if (createdAtEnd) {
      queryBuilder.andWhere('Permission.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `Permission.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('Permission.id')) {
        queryBuilder.addSelect('Permission.id');
      }
      if (
        !selectedFields.includes(`Permission.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`Permission.${sort}`);
      }
    } else {
      queryBuilder.select('Permission');
    }

    // RELATIONS
    if (include?.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`Permission.${relation}`, relation);
      }
    }

    // SORTING

    queryBuilder.orderBy(`Permission.${sort}`, order);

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
          `Some permissions were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // RESPONSE

    return {
      data,
      pagination: {
        resource: 'permission',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
