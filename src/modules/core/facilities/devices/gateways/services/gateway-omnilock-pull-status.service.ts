import { Injectable, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import {
  OmnilockGatewayListItem,
  resolveOmnilockGatewayId,
} from 'src/modules/core/facilities/devices/gateways/shared/gateway-omnilock-resolve.util';
import { OmnilockListGatewayLocksUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.use-case';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { fetchAllOmnilockGateways } from 'src/modules/integrations/omnilock/shared/omnilock-fetch-all-gateways.util';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { extractOmnilockPaginatedList } from 'src/modules/integrations/omnilock/shared/omnilock-paginated-list.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

interface OmnilockCredentials {
  omnilockClientId: string;
  omnilockMasterAccessToken: string;
}

export interface GatewayOmnilockPullStatusPatch {
  isOnline?: boolean | null;
  lastOnlineAt?: Date | null;
  rawLockCoverage?: unknown;
  rawLockCoverageUpdatedAt?: Date;
}

@Injectable({ scope: Scope.REQUEST })
export class GatewayOmnilockPullStatusService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly omnilockListGatewayLocksUseCase: OmnilockListGatewayLocksUseCase,
  ) {}

  async pullStatus(
    gateway: Gateway,
    credentials?: OmnilockCredentials,
    omnilockGateways?: OmnilockGatewayListItem[],
  ): Promise<Gateway> {
    const resolvedCredentials =
      credentials ?? (await this.resolveCredentials());
    if (!resolvedCredentials) {
      return gateway;
    }

    const list =
      omnilockGateways ??
      (await this.fetchOmnilockGatewayList(resolvedCredentials));
    if (list.length === 0) {
      return gateway;
    }

    const patch = await this.buildPatch(gateway, list, resolvedCredentials);
    if (Object.keys(patch).length === 0) {
      return gateway;
    }

    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    await gatewayRepository.update(gateway.id, patch);

    return { ...gateway, ...patch };
  }

  async fetchOmnilockGatewayList(
    credentials: OmnilockCredentials,
  ): Promise<OmnilockGatewayListItem[]> {
    try {
      return await fetchAllOmnilockGateways({
        omnilockListGatewaysUseCase: this.omnilockListGatewaysUseCase,
        clientId: credentials.omnilockClientId,
        token: credentials.omnilockMasterAccessToken,
      });
    } catch (error) {
      this.logger.warn(
        'GatewayOmnilockPullStatusService',
        `Failed Omnilock gateway/list: ${JSON.stringify(error)}`,
      );
      return [];
    }
  }

  async resolveCredentials(): Promise<OmnilockCredentials | null> {
    try {
      const omnilockAccessCredentialsResponse =
        await this.omnilockGetCredentialsUseCase.execute({
          doLogin: true,
        });

      const { omnilockClientId, omnilockMasterAccessToken } =
        omnilockAccessCredentialsResponse.data;

      if (!omnilockClientId || !omnilockMasterAccessToken) {
        return null;
      }

      return { omnilockClientId, omnilockMasterAccessToken };
    } catch (error) {
      this.logger.warn(
        'GatewayOmnilockPullStatusService',
        `Failed to resolve Omnilock credentials: ${JSON.stringify(error)}`,
      );
      return null;
    }
  }

  private async buildPatch(
    gateway: Gateway,
    omnilockGateways: OmnilockGatewayListItem[],
    credentials: OmnilockCredentials,
  ): Promise<GatewayOmnilockPullStatusPatch> {
    const patch: GatewayOmnilockPullStatusPatch = {};
    const now = new Date();

    const resolved = resolveOmnilockGatewayId(gateway, omnilockGateways);
    if (resolved === null || resolved === undefined) {
      this.logger.warn(
        'GatewayOmnilockPullStatusService',
        `Skipping pull for gateway ${gateway.id}: not found in Omnilock list.`,
      );
      return patch;
    }

    const match = omnilockGateways.find(
      item => String(item.gatewayId) === String(resolved.omnilockGatewayId),
    );

    if (match?.isOnline !== undefined) {
      patch.isOnline = match.isOnline;
      if (match.isOnline) {
        patch.lastOnlineAt = now;
      }
    }

    try {
      const gatewayLocksResponse =
        await this.omnilockListGatewayLocksUseCase.execute({
          clientId: credentials.omnilockClientId,
          token: credentials.omnilockMasterAccessToken,
          gateway: resolved.omnilockGatewayId,
          itemsPerPage: 1000,
          firstPage: 1,
        });

      const omnilockLocks = extractOmnilockPaginatedList(
        gatewayLocksResponse.data as Record<string, unknown>,
      );

      patch.rawLockCoverage = omnilockLocks;
      patch.rawLockCoverageUpdatedAt = now;
    } catch (error) {
      this.logger.warn(
        'GatewayOmnilockPullStatusService',
        `Failed Omnilock gateway/locks for gateway ${gateway.id}: ${JSON.stringify(error)}`,
      );
    }

    return patch;
  }
}
