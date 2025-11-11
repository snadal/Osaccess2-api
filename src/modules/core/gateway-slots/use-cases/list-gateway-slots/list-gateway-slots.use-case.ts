import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import { ListGatewaySlotsDto } from 'src/modules/core/gateway-slots/use-cases/list-gateway-slots/list-gateway-slots.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListGatewaySlotsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listGatewaySlotsDto: ListGatewaySlotsDto,
  ): Promise<CommonListResponseDto<GatewaySlot>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      name,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listGatewaySlotsDto;

    // REPOSITORY
    const gatewaySlotRepository: Repository<GatewaySlot> =
      await this.repositoryService.getRepository(GatewaySlot);

    // BUILD QUERY
    const queryBuilder =
      gatewaySlotRepository.createQueryBuilder('gatewaySlot');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('gatewaySlot.id IN (:...ids)', { ids });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(gatewaySlot.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'gatewaySlot',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: gatewaySlotRepository,
      alias: 'gatewaySlot',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: gatewaySlotRepository,
      alias: 'gatewaySlot',
      relations: includeRelations,
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: gatewaySlotRepository,
      alias: 'gatewaySlot',
      sort,
      order,
    });

    // PAGINATION
    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION
    const [gatewaySlots, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<GatewaySlot>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = gatewaySlots.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id.toString()));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some gateway slots were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE
    return buildListResponse<GatewaySlot>({
      data: gatewaySlots,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
