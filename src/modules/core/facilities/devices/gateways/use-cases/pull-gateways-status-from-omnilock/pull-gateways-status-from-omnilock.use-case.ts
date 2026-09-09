import { Injectable, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockPullStatusService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-pull-status.service';
import { OmnilockGatewayListItem } from 'src/modules/core/facilities/devices/gateways/shared/gateway-omnilock-resolve.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface PullGatewaysStatusFromOmnilockData {
  total: number;
  synced: number;
  skipped: number;
  failed: number;
}

export interface PullGatewaysStatusFromOmnilockOptions {
  /** Reuse Omnilock list from pull to avoid a second gateway/list fetch. */
  omnilockGatewayList?: OmnilockGatewayListItem[];
}

@Injectable({ scope: Scope.REQUEST })
export class PullGatewaysStatusFromOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly gatewayOmnilockPullStatusService: GatewayOmnilockPullStatusService,
  ) {}

  async execute(
    options: PullGatewaysStatusFromOmnilockOptions = {},
  ): Promise<CommonSingleResponseDto<PullGatewaysStatusFromOmnilockData>> {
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

    const result: PullGatewaysStatusFromOmnilockData = {
      total: gateways.length,
      synced: 0,
      skipped: 0,
      failed: 0,
    };

    const credentials =
      await this.gatewayOmnilockPullStatusService.resolveCredentials();
    if (!credentials) {
      return { data: { ...result, skipped: gateways.length } };
    }

    const omnilockGateways =
      options.omnilockGatewayList ??
      (await this.gatewayOmnilockPullStatusService.fetchOmnilockGatewayList(
        credentials,
      ));

    if (omnilockGateways.length === 0) {
      return { data: { ...result, skipped: gateways.length } };
    }

    for (const gateway of gateways) {
      try {
        await this.gatewayOmnilockPullStatusService.pullStatus(
          gateway,
          credentials,
          omnilockGateways,
        );
        result.synced += 1;
      } catch (error) {
        result.failed += 1;
        this.logger.warn(
          'PullGatewaysStatusFromOmnilockUseCase',
          `Failed to pull gateway status ${gateway.id}: ${JSON.stringify(error)}`,
        );
      }
    }

    return { data: result };
  }
}
