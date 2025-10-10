import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteLockSlotDto } from 'src/modules/core/lock-slot/commands/delete-lock-slot/delete-lock-slot.dto';
import { PutLockSlotUseCase } from 'src/modules/core/lock-slot/commands/put-lock-slot/put-lock-slot.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteLockSlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putLockSlotUseCase: PutLockSlotUseCase,
  ) {}

  async execute(
    deleteLockSlotDto: DeleteLockSlotDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteLockSlotDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Lock slot ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putLockSlotUseCase to perform the soft delete
      await this.putLockSlotUseCase.execute(updateDto);

      return {
        message: `Lock slot with id ${deleteLockSlotDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /lock-slots', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Lock slot not found.');
      }

      throw error;
    }
  }
}
