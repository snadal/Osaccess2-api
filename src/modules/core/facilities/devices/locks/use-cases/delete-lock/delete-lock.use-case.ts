import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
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

    // FIND EXISTING LOCK WITH LOCKSLOT RELATION

    const existingLock = await lockRepository.findOne({
      where: { id, isActive: true },
      relations: ['lockSlot'],
    });

    if (!existingLock) {
      throw new NotFoundException(`Lock with id ${id} not found.`);
    }

    // UNLINK LOCKSLOT (set lockId to null in LockSlot)
    if (existingLock.lockSlot) {
      existingLock.lockSlot.lock = null;
      // The lockSlot will be automatically updated by TypeORM
    }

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
