import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeleteSubSpaceDto } from 'src/modules/core/sub-space/commands/delete-sub-space/delete-sub-space.dto';
import { PutSubSpaceUseCase } from 'src/modules/core/sub-space/commands/put-sub-space/put-sub-space.use-case';

@Injectable()
export class DeleteSubSpaceUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putSubSpaceUseCase: PutSubSpaceUseCase,
  ) {}

  async execute(
    deleteSubSpaceDto: DeleteSubSpaceDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteSubSpaceDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Sub space ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putSubSpaceUseCase to perform the soft delete
      await this.putSubSpaceUseCase.execute(updateDto);

      return {
        message: `Sub space with id ${deleteSubSpaceDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /sub-spaces', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Sub space not found.');
      }

      throw error;
    }
  }
}
