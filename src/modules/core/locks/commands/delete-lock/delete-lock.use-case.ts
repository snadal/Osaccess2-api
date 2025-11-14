import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteLockDto } from 'src/modules/core/locks/commands/delete-lock/delete-lock.dto';
import { PutLockUseCase } from 'src/modules/core/locks/commands/put-lock/put-lock.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable()
export class DeleteLockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly putLockUseCase: PutLockUseCase,
  ) {}

  async execute(
    deleteLockDto: DeleteLockDto,
  ): Promise<CommonDeleteResponseDto> {
    try {
      // INPUT DESTRUCTURING

      const { id } = deleteLockDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Lock ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putLockUseCase to perform the soft delete
      await this.putLockUseCase.execute(updateDto);

      return {
        data: {
          message: `Lock with id ${deleteLockDto.id} has been successfully deleted.`,
        },
      };
    } catch (error) {
      this.logger.warn('DELETE /locks', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Lock not found.');
      }

      throw error;
    }
  }
}
