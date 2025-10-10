import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteKeyDto } from 'src/modules/core/key/commands/delete-key/delete-key.dto';
import { PutKeyUseCase } from 'src/modules/core/key/commands/put-key/put-key.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteKeyUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putKeyUseCase: PutKeyUseCase,
  ) {}

  async execute(deleteKeyDto: DeleteKeyDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteKeyDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Key ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putKeyUseCase to perform the soft delete
      await this.putKeyUseCase.execute(updateDto);

      return {
        message: `Key with id ${deleteKeyDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /keys', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Key not found.');
      }

      throw error;
    }
  }
}
