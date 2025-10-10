import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeleteSpaceDto } from 'src/modules/core/space/commands/delete-space/delete-space.dto';
import { PutSpaceUseCase } from 'src/modules/core/space/commands/put-space/put-space.use-case';

@Injectable()
export class DeleteSpaceUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putSpaceUseCase: PutSpaceUseCase,
  ) {}

  async execute(deleteSpaceDto: DeleteSpaceDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteSpaceDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Space ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putSpaceUseCase to perform the soft delete
      await this.putSpaceUseCase.execute(updateDto);

      return {
        message: `Space with id ${deleteSpaceDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /spaces', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Space not found.');
      }

      throw error;
    }
  }
}
