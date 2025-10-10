import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeleteMethodDto } from 'src/modules/core/method/commands/delete-method/delete-method.dto';
import { PutMethodUseCase } from 'src/modules/core/method/commands/put-method/put-method.use-case';

@Injectable()
export class DeleteMethodUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putMethodUseCase: PutMethodUseCase,
  ) {}

  async execute(
    deleteMethodDto: DeleteMethodDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteMethodDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Method ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putMethodUseCase to perform the soft delete
      await this.putMethodUseCase.execute(updateDto);

      return {
        message: `Method with id ${deleteMethodDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /methods', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Method not found.');
      }

      throw error;
    }
  }
}
