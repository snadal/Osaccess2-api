import { Injectable, Scope, NotFoundException, Inject } from '@nestjs/common';
import { GetGatewayListDto } from './get-gateway-list.dto';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { Gateway } from '../../entities/gateway.entity';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/lib/constants/enum.constant';
import { REQUEST } from '@nestjs/core';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { Request } from 'express';
import { CommonPaginationResponseDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getGatewayListDto: GetGatewayListDto,
  ): Promise<{ data: Gateway[]; pagination: CommonPaginationResponseDto }> {
    try {
      // INPUT DESTRUCTURE

      const {
        ids,
        name,
        page = 1,
        limit = 10,
        include,
        fields,
        sort = COMMON_PAGINATION_SORT_ENUM.ID,
      } = getGatewayListDto;

      // REPOSITORY

      const gatewayListRepository: Repository<Gateway> =
        await this.repositoryService.getRepository(Gateway);

      // QUERY BUILDER

      const queryBuilder = gatewayListRepository.createQueryBuilder('Gateway');

      // FILTERS

      if (ids?.length > 0) {
        queryBuilder.andWhere('Gateway.id IN (:...ids)', { ids });
      }

      if (name) {
        queryBuilder.andWhere('LOWER(Gateway.name) LIKE LOWER(:name)', {
          name: `%${name}%`,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Gateway.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Gateway.id')) {
          queryBuilder.addSelect('Gateway.id');
        }

        if (
          !selectedFields.includes(`Gateway.${sort}`) &&
          sort !== COMMON_PAGINATION_SORT_ENUM.ID
        ) {
          queryBuilder.addSelect(`Gateway.${sort}`);
        }
      } else {
        queryBuilder.select('Gateway');
      }

      // RELATIONS

      if (include && include.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Gateway.${relation}`, relation);
        }
      }

      // SORTING

      queryBuilder.orderBy(`Gateway.${sort}`, 'ASC');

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
            `Some gateways were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
          );
        }
      }

      // RESPONSE

      return {
        data,
        pagination: {
          resource: 'gateway',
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
