import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { DeleteLockUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/delete-lock/delete-lock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { DeleteLockSlotDto } from './delete-lock-slot.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockSlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    @Inject(forwardRef(() => DeleteLockUseCase))
    private readonly deleteLockUseCase: DeleteLockUseCase,
  ) {}

  async execute(
    deleteLockSlotDto: DeleteLockSlotDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteLockSlotDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    // FIND EXISTING MODEL WITH LOCK RELATION

    const existingLockSlot = await lockSlotRepository.findOne({
      where: { id, isActive: true },
      relations: ['lock'],
    });

    if (!existingLockSlot) {
      throw new NotFoundException(`LockSlot with id ${id} not found.`);
    }

    // DELETE ASSOCIATED LOCK IF EXISTS
    if (existingLockSlot.lock) {
      try {
        await this.deleteLockUseCase.execute({
          id: existingLockSlot.lock.id,
        });
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          this.logger.error('DELETE /lock-slots', error.message, error.stack);
          throw error;
        }
      }
    }

    // SOFT DELETE LOCKSLOT

    existingLockSlot.isActive = false;
    existingLockSlot.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: lockSlotRepository,
      entity: existingLockSlot,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'LockSlot deleted successfully' } };
  }
}
