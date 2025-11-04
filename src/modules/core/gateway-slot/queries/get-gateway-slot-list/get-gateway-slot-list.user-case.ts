import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/entity-enum.constant';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { GatewaySlot } from 'src/modules/core/gateway-slot/entities/gateway-slot.entity';
import { GetGatewaySlotListDto } from 'src/modules/core/gateway-slot/queries/get-gateway-slot-list/get-gateway-slot-list.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewaySlotListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getGatewaySlotListDto: GetGatewaySlotListDto,
  ): Promise<{ data: GatewaySlot[]; pagination: CommonPaginationResponseDto }> {
    // INPUT DESTRUCTURE

    const {
      ids,
      name,
      page = 1,
      limit = 10,
      include,
      fields,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
    } = getGatewaySlotListDto;

    // REPOSITORY

    const gatewaySlotListRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // CREATE QUERY BUILDER

    const queryBuilder =
      gatewaySlotListRepository.createQueryBuilder('GatewaySlot');

    // FILTERS
    if (ids?.length > 0) {
      queryBuilder.andWhere('GatewaySlot.id IN (:...ids)', { ids });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(GatewaySlot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `GatewaySlot.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('GatewaySlot.id')) {
        queryBuilder.addSelect('GatewaySlot.id');
      }
      if (
        !selectedFields.includes(`GatewaySlot.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`GatewaySlot.${sort}`);
      }
    } else {
      queryBuilder.select('GatewaySlot');
    }

    // RELATIONS
    if (include && include.length > 0) {
      for (const relation of include) {
        queryBuilder.leftJoinAndSelect(`GatewaySlot.${relation}`, relation);
      }
    }

    // SORTING

    queryBuilder.orderBy(`GatewaySlot.${sort}`, 'ASC');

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
      const missingIds = ids.filter(id => !foundIds.includes(id.toString()));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some gateway slots were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // RESPONSE

    return {
      data,
      pagination: {
        resource: 'gateway slot',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
