import { Injectable, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockSyncService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-sync.service';
import { OmnilockGatewayListItem } from 'src/modules/core/facilities/devices/gateways/shared/gateway-omnilock-resolve.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface SyncGatewaysOmnilockData {
  total: number;
  synced: number;
  skipped: number;
  failed: number;
}

export interface SyncGatewaysOmnilockOptions {
  /** Reuse Omnilock list from pull to avoid a second gateway/list fetch. */
  omnilockGatewayList?: OmnilockGatewayListItem[];
}

@Injectable({ scope: Scope.REQUEST })
export class SyncGatewaysOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly gatewayOmnilockSyncService: GatewayOmnilockSyncService,
  ) {}

  async execute(
    options: SyncGatewaysOmnilockOptions = {},
  ): Promise<CommonSingleResponseDto<SyncGatewaysOmnilockData>> {
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    const queryBuilder = gatewayRepository.createQueryBuilder('gateway');

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'gateway',
      includeDeleted: false,
    });

    const [gateways] = await RepositoryUtils.getEntitiesByQueryBuilder<Gateway>(
      {
        queryBuilder,
        logger: this.logger,
      },
    );

    const result: SyncGatewaysOmnilockData = {
      total: gateways.length,
      synced: 0,
      skipped: 0,
      failed: 0,
    };

    const credentials =
      await this.gatewayOmnilockSyncService.resolveCredentials();
    if (!credentials) {
      return { data: { ...result, skipped: gateways.length } };
    }

    const omnilockGateways =
      options.omnilockGatewayList ??
      (await this.gatewayOmnilockSyncService.fetchOmnilockGatewayList(
        credentials,
      ));

    if (omnilockGateways.length === 0) {
      return { data: { ...result, skipped: gateways.length } };
    }

    for (const gateway of gateways) {
      try {
        await this.gatewayOmnilockSyncService.syncGateway(
          gateway,
          credentials,
          omnilockGateways,
        );
        result.synced += 1;
      } catch (error) {
        result.failed += 1;
        this.logger.warn(
          'SyncGatewaysOmnilockUseCase',
          `Failed to sync gateway ${gateway.id}: ${JSON.stringify(error)}`,
        );
      }
    }

    return { data: result };
  }
}
