import { Injectable, Scope } from '@nestjs/common';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { PushLockSlotNameToOmnilockUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/push-lock-slot-name-to-omnilock/push-lock-slot-name-to-omnilock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

export interface PushLockSlotsNameToOmnilockData {
  total: number;
  synced: number;
  unchanged: number;
  skipped: number;
  failed: number;
}

@Injectable({ scope: Scope.REQUEST })
export class PushLockSlotsNameToOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly pushLockSlotNameToOmnilockUseCase: PushLockSlotNameToOmnilockUseCase,
  ) {}

  async execute(): Promise<
    CommonSingleResponseDto<PushLockSlotsNameToOmnilockData>
  > {
    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'lockSlot',
      includeDeleted: false,
    });

    queryBuilder
      .innerJoinAndSelect('lockSlot.lock', 'lock')
      .andWhere('lock.externalId IS NOT NULL');

    const [lockSlots] =
      await RepositoryUtils.getEntitiesByQueryBuilder<LockSlot>({
        queryBuilder,
        logger: this.logger,
      });

    const result: PushLockSlotsNameToOmnilockData = {
      total: lockSlots.length,
      synced: 0,
      unchanged: 0,
      skipped: 0,
      failed: 0,
    };

    for (const lockSlot of lockSlots) {
      try {
        const { data } = await this.pushLockSlotNameToOmnilockUseCase.execute({
          id: lockSlot.id,
        });

        if (data.result === 'synced') {
          result.synced += 1;
        } else if (data.result === 'unchanged') {
          result.unchanged += 1;
        } else {
          result.skipped += 1;
        }
      } catch (error) {
        result.failed += 1;
        this.logger.warn(
          'PushLockSlotsNameToOmnilockUseCase',
          `Failed to push lock slot ${lockSlot.id} name to Omnilock: ${JSON.stringify(error)}`,
        );
      }
    }

    return { data: result };
  }
}
