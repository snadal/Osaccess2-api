import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { OmnilockListGatewaysByLockUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways-by-lock/omnilock-list-gateways-by-lock.use-case';
import { OmnilockGetLockDetailUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

interface OmnilockCredentials {
  omnilockClientId: string;
  omnilockMasterAccessToken: string;
}

export interface LockOmnilockSyncPatch {
  battery?: number;
  batteryUpdatedAt?: Date;
  bestRssi?: number | null;
  bestRssiUpdatedAt?: Date;
  bestRssiLastSignalAt?: Date;
}

@Injectable({ scope: Scope.REQUEST })
export class LockOmnilockSyncService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysByLockUseCase: OmnilockListGatewaysByLockUseCase,
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
  ) {}

  async syncLock(lock: Lock, credentials?: OmnilockCredentials): Promise<Lock> {
    const resolvedCredentials =
      credentials ?? (await this.resolveCredentials());
    if (!resolvedCredentials) {
      return lock;
    }

    const omnilockLockId = this.resolveOmnilockLockId(lock);
    if (omnilockLockId === null) {
      return lock;
    }

    const patch = await this.fetchOmnilockStatusPatch(
      omnilockLockId,
      resolvedCredentials,
      lock,
    );

    if (Object.keys(patch).length === 0) {
      return lock;
    }

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    await lockRepository.update(lock.id, patch);

    return { ...lock, ...patch };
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
        this.logger.warn(
          'LockOmnilockSyncService',
          'Skipping Omnilock sync: missing clientId or token.',
        );
        return null;
      }

      return { omnilockClientId, omnilockMasterAccessToken };
    } catch (error) {
      this.logger.warn(
        'LockOmnilockSyncService',
        `Failed to resolve Omnilock credentials: ${JSON.stringify(error)}`,
      );
      return null;
    }
  }

  resolveOmnilockLockId(lock: Lock): number | null {
    if (!lock.externalId) {
      return null;
    }

    const omnilockLockId = Number(lock.externalId);
    if (Number.isNaN(omnilockLockId)) {
      this.logger.warn(
        'LockOmnilockSyncService',
        `Skipping Omnilock sync for lock ${lock.id}: invalid externalId "${lock.externalId}".`,
      );
      return null;
    }

    return omnilockLockId;
  }

  private async fetchOmnilockStatusPatch(
    omnilockLockId: number,
    credentials: OmnilockCredentials,
    lock: Lock,
  ): Promise<LockOmnilockSyncPatch> {
    const patch: LockOmnilockSyncPatch = {};
    const now = new Date();

    try {
      const omnilockLockDetailResponse =
        await this.omnilockGetLockDetailUseCase.execute({
          clientId: credentials.omnilockClientId,
          token: credentials.omnilockMasterAccessToken,
          ID: omnilockLockId,
        });

      const electricQuantity = omnilockLockDetailResponse.data.electricQuantity;
      if (electricQuantity !== undefined && lock.battery !== electricQuantity) {
        patch.battery = electricQuantity;
        patch.batteryUpdatedAt = now;
      }
    } catch (error) {
      this.logger.warn(
        'LockOmnilockSyncService',
        `Failed Omnilock lock/detail for lock ${lock.id}: ${JSON.stringify(error)}`,
      );
    }

    try {
      const omnilockGatewaysByLockResponse =
        await this.omnilockListGatewaysByLockUseCase.execute({
          clientId: credentials.omnilockClientId,
          token: credentials.omnilockMasterAccessToken,
          lockId: omnilockLockId,
        });

      patch.bestRssiUpdatedAt = now;

      const rssis = (omnilockGatewaysByLockResponse.data.list ?? [])
        .map(item => item.rssi)
        .filter((rssi): rssi is number => rssi !== undefined);

      if (rssis.length > 0) {
        patch.bestRssi = Math.max(...rssis);
        patch.bestRssiLastSignalAt = now;
      } else if (lock.bestRssi !== null) {
        patch.bestRssi = null;
      }
    } catch (error) {
      this.logger.warn(
        'LockOmnilockSyncService',
        `Failed Omnilock gateway/listByLock for lock ${lock.id}: ${JSON.stringify(error)}`,
      );
    }

    return patch;
  }
}
