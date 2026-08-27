import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { coreGatewayMatchesOmnilockList } from 'src/modules/core/facilities/devices/gateways/shared/gateway-omnilock-match.util';
import { CreateGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/create-gateway/create-gateway.use-case';
import { DeleteGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/delete-gateway/delete-gateway.use-case';
import { GetGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/get-gateway/get-gateway.use-case';
import { PullGatewaysStatusFromOmnilockUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/pull-gateways-status-from-omnilock/pull-gateways-status-from-omnilock.use-case';
import { UpdateGatewayUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/update-gateway/update-gateway.use-case';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { fetchAllOmnilockGateways } from 'src/modules/integrations/omnilock/shared/omnilock-fetch-all-gateways.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface PullGatewaysData {
  totalFromOmnilock: number;
  existingInCore: number;
  updatedExternalIds: number;
  createdGateways: number;
  deletedGateways: number;
  skippedWithoutMac: number;
  statusSynced: number;
  statusSyncFailed: number;
}

@Injectable({ scope: Scope.REQUEST })
export class PullGatewaysUseCase {
  private static readonly OMNILOCK_ITEMS_PER_PAGE = 100;

  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly pullGatewaysStatusFromOmnilockUseCase: PullGatewaysStatusFromOmnilockUseCase,
    private readonly getGatewayUseCase: GetGatewayUseCase,
    private readonly createGatewayUseCase: CreateGatewayUseCase,
    private readonly updateGatewayUseCase: UpdateGatewayUseCase,
    private readonly deleteGatewayUseCase: DeleteGatewayUseCase,
  ) {}

  async execute(): Promise<CommonSingleResponseDto<PullGatewaysData>> {
    const omnilockGateways = await fetchAllOmnilockGateways({
      omnilockListGatewaysUseCase: this.omnilockListGatewaysUseCase,
      itemsPerPage: PullGatewaysUseCase.OMNILOCK_ITEMS_PER_PAGE,
    });

    const result: PullGatewaysData = {
      totalFromOmnilock: omnilockGateways.length,
      existingInCore: 0,
      updatedExternalIds: 0,
      createdGateways: 0,
      deletedGateways: 0,
      skippedWithoutMac: 0,
      statusSynced: 0,
      statusSyncFailed: 0,
    };

    for (const omnilockGateway of omnilockGateways) {
      const externalId = this.toNumberOrUndefined(omnilockGateway.gatewayId);
      const macAddress = omnilockGateway.gatewayMac?.trim();

      const existingGateway = await this.findExistingGateway({
        externalId,
        macAddress,
      });

      if (existingGateway) {
        result.existingInCore += 1;

        if (
          externalId !== undefined &&
          String(existingGateway.externalId ?? '') !== String(externalId)
        ) {
          await this.updateGatewayUseCase.execute({
            id: existingGateway.id,
            externalId,
            name: omnilockGateway.gatewayName?.trim() ?? existingGateway.name,
            alias: omnilockGateway.gatewayName?.trim() ?? existingGateway.alias,
            version:
              omnilockGateway.gatewayVersion?.toString() ??
              existingGateway.version,
          });
          result.updatedExternalIds += 1;
        }

        continue;
      }

      if (!macAddress) {
        result.skippedWithoutMac += 1;
        continue;
      }

      const alias =
        omnilockGateway.gatewayName?.trim() ||
        `Omnilock Gateway ${externalId ?? macAddress}`;
      const name = omnilockGateway.gatewayName?.trim() || alias;

      await this.createGatewayUseCase.execute({
        name,
        macAddress,
        externalId,
        alias,
        version: omnilockGateway.gatewayVersion?.toString(),
      });
      result.createdGateways += 1;
    }

    const coreGateways = await this.listActiveCoreGateways();
    for (const coreGateway of coreGateways) {
      if (coreGatewayMatchesOmnilockList(coreGateway, omnilockGateways)) {
        continue;
      }

      try {
        await this.deleteGatewayUseCase.execute({ id: coreGateway.id });
        result.deletedGateways += 1;
      } catch (error) {
        this.logger.warn(
          'PullGatewaysUseCase',
          `Failed to delete stale gateway ${coreGateway.id}: ${JSON.stringify(error)}`,
        );
      }
    }

    if (omnilockGateways.length > 0) {
      const statusSync =
        await this.pullGatewaysStatusFromOmnilockUseCase.execute({
          omnilockGatewayList: omnilockGateways,
        });
      result.statusSynced = statusSync.data.synced;
      result.statusSyncFailed = statusSync.data.failed;
    }

    return { data: result };
  }

  private async listActiveCoreGateways(): Promise<Gateway[]> {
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

    return gateways;
  }

  private async findExistingGateway(params: {
    externalId?: number;
    macAddress?: string;
  }): Promise<Gateway | null> {
    const { externalId, macAddress } = params;

    if (externalId !== undefined) {
      try {
        const response = await this.getGatewayUseCase.execute({ externalId });
        return response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    if (macAddress) {
      try {
        const response = await this.getGatewayUseCase.execute({ macAddress });
        return response.data;
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }
    }

    return null;
  }

  private toNumberOrUndefined(value: unknown): number | undefined {
    if (value === null || value === undefined) {
      return undefined;
    }
    const numberValue = Number(value);
    return Number.isNaN(numberValue) ? undefined : numberValue;
  }
}
