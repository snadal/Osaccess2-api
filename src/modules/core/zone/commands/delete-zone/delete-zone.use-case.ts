import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeleteZoneDto } from 'src/modules/core/zone/commands/delete-zone/delete-zone.dto';
import { PutZoneUseCase } from 'src/modules/core/zone/commands/put-zone/put-zone.use-case';

@Injectable()
export class DeleteZoneUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putZoneUseCase: PutZoneUseCase,
  ) {}

  async execute(deleteZoneDto: DeleteZoneDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteZoneDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Zone ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putZoneUseCase to perform the soft delete
      await this.putZoneUseCase.execute(updateDto);

      return {
        message: `Zone with id ${deleteZoneDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /zones', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Zone not found.');
      }

      throw error;
    }
  }
}
