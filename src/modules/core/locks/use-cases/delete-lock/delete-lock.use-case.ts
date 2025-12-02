import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { UpdateLockUseCase } from '../update-lock/update-lock.use-case';
import { DeleteLockDto } from './delete-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteLockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly updateLockUseCase: UpdateLockUseCase,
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

    // GET EXISTING LOCK

    try {
      // Prepare update DTO for soft delete
      // Set isActive to false and remove the lock from its slot
      const updateDto = {
        id,
        isActive: false,
        lockSlotId: null, // Frees the LockSlot for another Lock
      };

      // Use updateLockUseCase to perform the soft delete
      await this.updateLockUseCase.execute(updateDto);
    } catch (error) {
      this.logger.warn('DELETE /locks', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error instanceof NotFoundException) {
        throw new NotFoundException('Lock not found.');
      }

      throw error;
    }

    return {
      data: {
        message: 'Lock deleted successfully',
      },
    };
  }
}
