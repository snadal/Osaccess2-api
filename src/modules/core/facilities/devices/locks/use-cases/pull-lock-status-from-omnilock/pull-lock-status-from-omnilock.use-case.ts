import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockOmnilockPullStatusService } from 'src/modules/core/facilities/devices/locks/services/lock-omnilock-pull-status.service';
import { GetLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock/get-lock.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { PullLockStatusFromOmnilockDto } from './pull-lock-status-from-omnilock.dto';

export type PullLockStatusFromOmnilockData = Lock & {
  removedBecauseMissingInOmnilock?: boolean;
};

@Injectable({ scope: Scope.REQUEST })
export class PullLockStatusFromOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getLockUseCase: GetLockUseCase,
    private readonly lockOmnilockPullStatusService: LockOmnilockPullStatusService,
  ) {}

  async execute(
    pullLockStatusFromOmnilockDto: PullLockStatusFromOmnilockDto,
  ): Promise<{ data: PullLockStatusFromOmnilockData }> {
    // INPUT DESTRUCTURING

    const { id } = pullLockStatusFromOmnilockDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Lock id must be provided to pull Omnilock status.',
      );
    }

    // GET EXISTING LOCK

    let existingLock: Lock;
    try {
      const response = await this.getLockUseCase.execute({ id });
      existingLock = response.data;
    } catch (error) {
      this.logger.warn(
        'POST /locks/:id/pull-status-from-omnilock',
        error.message,
      );
      throw new NotFoundException('Lock not found.');
    }

    if (!existingLock.externalId) {
      throw new BadRequestException(
        'Lock does not have an externalId. Cannot pull Omnilock status.',
      );
    }

    // PULL OMNILOCK STATUS

    const result =
      await this.lockOmnilockPullStatusService.pullStatusDetailed(
        existingLock,
      );

    if (result.outcome === 'removedBecauseMissingInOmnilock') {
      return {
        data: {
          ...existingLock,
          isActive: false,
          deletedAt: new Date(),
          removedBecauseMissingInOmnilock: true,
        },
      };
    }

    // RESPONSE

    return { data: result.lock };
  }
}
