import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteFloorDto } from 'src/modules/core/floor/commands/delete-floor/delete-floor.dto';
import { PutFloorUseCase } from 'src/modules/core/floor/commands/put-floor/put-floor.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteFloorUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putFloorUseCase: PutFloorUseCase,
  ) {}

  async execute(deleteFloorDto: DeleteFloorDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteFloorDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Floor ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putFloorUseCase to perform the soft delete
      await this.putFloorUseCase.execute(updateDto);

      return {
        message: `Floor with id ${deleteFloorDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /floor', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Floor not found.');
      }

      throw error;
    }
  }
}
