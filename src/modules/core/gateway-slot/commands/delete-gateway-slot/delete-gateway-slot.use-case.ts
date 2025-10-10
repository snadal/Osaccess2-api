import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteGatewaySlotDto } from 'src/modules/core/gateway-slot/commands/delete-gateway-slot/delete-gateway-slot.dto';
import { PutGatewaySlotUseCase } from 'src/modules/core/gateway-slot/commands/put-gateway-slot/put-gateway-slot.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteGatewaySlotUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putGatewaySlotUseCase: PutGatewaySlotUseCase,
  ) {}

  async execute(
    deleteGatewaySlotDto: DeleteGatewaySlotDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteGatewaySlotDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Gateway slot ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putGatewaySlotUseCase to perform the soft delete
      await this.putGatewaySlotUseCase.execute(updateDto);

      return {
        message: `Gateway slot with id ${deleteGatewaySlotDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateway-slots', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Gateway slot not found.');
      }

      throw error;
    }
  }
}
