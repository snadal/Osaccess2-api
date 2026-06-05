import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockEnrichmentService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-enrichment.service';
import { ListGatewaysDto } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListGatewaysUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly gatewayOmnilockEnrichmentService: GatewayOmnilockEnrichmentService,
  ) {}

  async execute(
    listGatewaysDto: ListGatewaysDto,
  ): Promise<CommonListResponseDto<Gateway>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      externalIds,
      name,
      includeDeleted,
      includeOmnilockConnectivity,
      fields,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listGatewaysDto;

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // BUILD QUERY
    const queryBuilder = gatewayRepository.createQueryBuilder('gateway');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('gateway.id IN (:...ids)', { ids });
    }
    if (externalIds?.length > 0) {
      queryBuilder.andWhere('gateway.externalId IN (:...externalIds)', {
        externalIds,
      });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(gateway.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'gateway',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: gatewayRepository,
      alias: 'gateway',
      fields,
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: gatewayRepository,
      alias: 'gateway',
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
    const [gateways, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Gateway>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = gateways.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some gateways were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    if (includeOmnilockConnectivity) {
      await this.gatewayOmnilockEnrichmentService.enrichGateways(gateways, {
        refresh: true,
      });
    }

    // BUILD RESPONSE
    return buildListResponse<Gateway>({
      data: gateways,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
