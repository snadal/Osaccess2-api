import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockEnrichmentService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-enrichment.service';
import { GetGatewayDto } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetGatewayUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly gatewayOmnilockEnrichmentService: GatewayOmnilockEnrichmentService,
  ) {}

  async execute(
    getGatewayDto: GetGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    // INPUT DESTRUCTURING
    const {
      id,
      macAddress,
      externalId,
      name,
      includeDeleted,
      includeOmnilockConnectivity = false,
      fields,
    } = getGatewayDto;

    // INPUT VALIDATION
    // At least one of id, macAddress, externalId or name must be provided
    if (!id && !macAddress && externalId === undefined && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id, macAddress, externalId, or name.',
      );
    }

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // BUILD QUERY
    const queryBuilder = gatewayRepository.createQueryBuilder('gateway');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('gateway.id = :id', { id });
    } else if (macAddress) {
      queryBuilder.where('gateway.macAddress = :macAddress', { macAddress });
    } else if (externalId !== undefined) {
      queryBuilder.where('gateway.externalId = :externalId', { externalId });
    } else if (name) {
      queryBuilder.where('gateway.name = :name', { name });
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

    // QUERY EXECUTION
    const gateway = await RepositoryUtils.getEntityByQueryBuilder<Gateway>({
      queryBuilder,
      logger: this.logger,
    });

    if (!gateway) {
      const identifier = id
        ? `ID ${id}`
        : macAddress
          ? `macAddress ${macAddress}`
          : externalId !== undefined
            ? `externalId ${externalId}`
            : `name ${name}`;
      throw new NotFoundException(
        `Gateway with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    if (includeOmnilockConnectivity) {
      await this.gatewayOmnilockEnrichmentService.enrichGateways([gateway], {
        refresh: true,
      });
    } else {
      await this.gatewayOmnilockEnrichmentService.applyCachedConnectivity([
        gateway,
      ]);
    }

    return { data: gateway };
  }
}
