import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { OmnilockDeleteLockUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-delete-lock/omnilock-delete-lock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { DeleteLockDto } from './delete-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockDeleteLockUseCase: OmnilockDeleteLockUseCase,
  ) {}

  async execute(
    deleteLockDto: DeleteLockDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteLockDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // FIND EXISTING LOCK

    const existingLock = await lockRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingLock) {
      throw new NotFoundException(
        `Lock with id ${id} not found or is inactive.`,
      );
    }

    // DELETE OMNILLOCK LOCK (best-effort: local unlink must not depend on this)
    if (existingLock.externalId) {
      try {
        await this.omnilockDeleteLockUseCase.execute({
          ID: Number(existingLock.externalId),
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown Omnilock error.';
        this.logger.warn(
          'DeleteLockUseCase',
          `Omnilock lock/delete failed for externalId ${existingLock.externalId}; continuing with local unlink and soft-delete. Reason: ${message}`,
        );
      }
    }

    // UNLINK LOCKSLOT (owning side holds lock_id FK)
    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    await lockSlotRepository.query(
      `UPDATE lock_slot SET lock_id = NULL WHERE lock_id = $1`,
      [id],
    );

    // SOFT DELETE LOCK

    existingLock.isActive = false;
    existingLock.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: lockRepository,
      entity: existingLock,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return {
      data: {
        message: 'Lock deleted successfully',
      },
    };
  }
}
