import { forwardRef, Inject, Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { mapOmnilockLockDetailToLockPatch } from 'src/modules/core/facilities/devices/locks/shared/lock-omnilock-detail-map.util';
import { isOmnilockLockMissingError } from 'src/modules/core/facilities/devices/locks/shared/omnilock-lock-missing.util';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import {
  hasCoverageSignal,
  parseRawGatewayCoverage,
} from 'src/modules/core/facilities/devices/shared/omnilock-coverage.util';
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

export type LockOmnilockPullStatusPatch = Partial<Lock> & {
  rawGatewayCoverage?: unknown;
  rawGatewayCoverageUpdatedAt?: Date;
};

export type LockOmnilockPullStatusResult =
  | { outcome: 'updated'; lock: Lock }
  | {
      outcome: 'removedBecauseMissingInOmnilock';
      lockId: number;
      externalId: string | null;
    }
  | { outcome: 'unchanged'; lock: Lock };

@Injectable({ scope: Scope.REQUEST })
export class LockOmnilockPullStatusService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysByLockUseCase: OmnilockListGatewaysByLockUseCase,
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
    @Inject(forwardRef(() => DeleteLockUseCase))
    private readonly deleteLockUseCase: DeleteLockUseCase,
  ) {}

  async pullStatus(
    lock: Lock,
    credentials?: OmnilockCredentials,
  ): Promise<Lock> {
    const result = await this.pullStatusDetailed(lock, credentials);
    if (result.outcome === 'removedBecauseMissingInOmnilock') {
      return { ...lock, isActive: false, deletedAt: new Date() };
    }
    return result.lock;
  }

  async pullStatusDetailed(
    lock: Lock,
    credentials?: OmnilockCredentials,
  ): Promise<LockOmnilockPullStatusResult> {
    const resolvedCredentials =
      credentials ?? (await this.resolveCredentials());
    if (!resolvedCredentials) {
      return { outcome: 'unchanged', lock };
    }

    const omnilockLockId = this.resolveOmnilockLockId(lock);
    if (omnilockLockId === null) {
      return { outcome: 'unchanged', lock };
    }

    let lockMissingInOmnilock = false;

    const patch = await this.fetchOmnilockStatusPatch(
      omnilockLockId,
      resolvedCredentials,
      lock,
      missing => {
        lockMissingInOmnilock = missing;
      },
    );

    if (lockMissingInOmnilock) {
      this.logger.warn(
        'LockOmnilockPullStatusService',
        `Omnilock lock missing for local lock ${lock.id} (externalId ${lock.externalId}); soft-deleting and unlinking.`,
      );
      await this.deleteLockUseCase.execute({ id: lock.id });
      return {
        outcome: 'removedBecauseMissingInOmnilock',
        lockId: lock.id,
        externalId: lock.externalId ?? null,
      };
    }

    if (Object.keys(patch).length === 0) {
      return { outcome: 'unchanged', lock };
    }

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    await lockRepository.update(lock.id, patch);

    return { outcome: 'updated', lock: { ...lock, ...patch } };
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
          'LockOmnilockPullStatusService',
          'Skipping Omnilock status pull: missing clientId or token.',
        );
        return null;
      }

      return { omnilockClientId, omnilockMasterAccessToken };
    } catch (error) {
      this.logger.warn(
        'LockOmnilockPullStatusService',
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
        'LockOmnilockPullStatusService',
        `Skipping Omnilock status pull for lock ${lock.id}: invalid externalId "${lock.externalId}".`,
      );
      return null;
    }

    return omnilockLockId;
  }

  private async fetchOmnilockStatusPatch(
    omnilockLockId: number,
    credentials: OmnilockCredentials,
    lock: Lock,
    onLockMissing?: (missing: boolean) => void,
  ): Promise<LockOmnilockPullStatusPatch> {
    const patch: LockOmnilockPullStatusPatch = {};
    const now = new Date();

    try {
      const omnilockLockDetailResponse =
        await this.omnilockGetLockDetailUseCase.execute({
          clientId: credentials.omnilockClientId,
          token: credentials.omnilockMasterAccessToken,
          ID: omnilockLockId,
        });

      const detail = omnilockLockDetailResponse.data;
      Object.assign(patch, mapOmnilockLockDetailToLockPatch(detail));

      const electricQuantity = detail.electricQuantity;
      if (electricQuantity !== undefined && lock.battery !== electricQuantity) {
        patch.battery = electricQuantity;
        patch.batteryUpdatedAt = now;
      }
    } catch (error) {
      if (isOmnilockLockMissingError(error)) {
        onLockMissing?.(true);
        return {};
      }
      this.logger.warn(
        'LockOmnilockPullStatusService',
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

      const list = omnilockGatewaysByLockResponse.data.list ?? [];
      patch.rawGatewayCoverage = list;
      patch.rawGatewayCoverageUpdatedAt = now;

      const coverage = parseRawGatewayCoverage(list);
      if (hasCoverageSignal(coverage)) {
        patch.lastOnlineAt = now;
      }
    } catch (error) {
      this.logger.warn(
        'LockOmnilockPullStatusService',
        `Failed Omnilock gateway/listByLock for lock ${lock.id}: ${JSON.stringify(error)}`,
      );
    }

    return patch;
  }
}
