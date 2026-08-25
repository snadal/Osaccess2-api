import { Injectable, Scope } from '@nestjs/common';
import { Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { GatewayOmnilockPullStatusService } from 'src/modules/core/facilities/devices/gateways/services/gateway-omnilock-pull-status.service';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import {
  OmnilockGatewayLockItem,
  parseRawLockCoverage,
} from 'src/modules/core/facilities/devices/shared/omnilock-coverage.util';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

export interface GatewayLockConnectivity {
  lockId: number;
  omnilockLockId?: number;
  rssi: number;
  lockName?: string | null;
  lockAlias?: string | null;
  lockMac?: string | null;
}

export interface EnrichGatewaysOmnilockOptions {
  /** When true, fetches Omnilock and persists raw coverage before applying cached fields. */
  refresh?: boolean;
}

@Injectable({ scope: Scope.REQUEST })
export class GatewayOmnilockEnrichmentService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly gatewayOmnilockPullStatusService: GatewayOmnilockPullStatusService,
  ) {}

  async enrichGateways(
    gateways: Gateway[],
    options: EnrichGatewaysOmnilockOptions = {},
  ): Promise<void> {
    if (gateways.length === 0) {
      return;
    }

    if (options.refresh) {
      const credentials =
        await this.gatewayOmnilockPullStatusService.resolveCredentials();
      if (!credentials) {
        return;
      }

      const omnilockGateways =
        await this.gatewayOmnilockPullStatusService.fetchOmnilockGatewayList(
          credentials,
        );

      for (const gateway of gateways) {
        const updated = await this.gatewayOmnilockPullStatusService.pullStatus(
          gateway,
          credentials,
          omnilockGateways,
        );
        Object.assign(gateway, updated);
      }
    }

    await this.applyCachedConnectivity(gateways);
  }

  async applyCachedConnectivity(gateways: Gateway[]): Promise<void> {
    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    for (const gateway of gateways) {
      const omnilockLocks = parseRawLockCoverage(gateway.rawLockCoverage);
      gateway.connectivity = await this.buildConnectivity(
        omnilockLocks,
        lockRepository,
      );
    }
  }

  private async buildConnectivity(
    omnilockLocks: OmnilockGatewayLockItem[],
    lockRepository: Repository<Lock>,
  ): Promise<GatewayLockConnectivity[]> {
    if (omnilockLocks.length === 0) {
      return [];
    }

    const omnilockLockIds = omnilockLocks
      .map(item => item.lockId)
      .filter(
        (lockId): lockId is number => lockId !== null && lockId !== undefined,
      );

    const internalLocks =
      omnilockLockIds.length > 0
        ? await lockRepository
            .createQueryBuilder('lock')
            .where('lock.externalId IN (:...externalIds)', {
              externalIds: omnilockLockIds.map(id => String(id)),
            })
            .getMany()
        : [];

    const lockExternalIdToInternalIdMap = new Map<string, number>();
    for (const lock of internalLocks) {
      if (lock.externalId !== null && lock.externalId !== undefined) {
        lockExternalIdToInternalIdMap.set(lock.externalId.toString(), lock.id);
      }
    }

    const connectivity: GatewayLockConnectivity[] = [];
    for (const omnilockLock of omnilockLocks) {
      if (
        omnilockLock.lockId === null ||
        omnilockLock.lockId === undefined ||
        omnilockLock.rssi === undefined
      ) {
        continue;
      }

      const internalLockId = lockExternalIdToInternalIdMap.get(
        omnilockLock.lockId.toString(),
      );

      connectivity.push({
        lockId: internalLockId ?? 0,
        omnilockLockId: omnilockLock.lockId,
        rssi: omnilockLock.rssi,
        lockName: omnilockLock.lockName ?? null,
        lockAlias: omnilockLock.lockAlias ?? null,
        lockMac: omnilockLock.lockMac ?? null,
      });
    }

    connectivity.sort((a, b) => b.rssi - a.rssi);
    return connectivity;
  }
}
