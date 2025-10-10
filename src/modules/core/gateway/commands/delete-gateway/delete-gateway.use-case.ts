import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteGatewayDto } from 'src/modules/core/gateway/commands/delete-gateway/delete-gateway.dto';
import { PutGatewayUseCase } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteGatewayUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putGatewayUseCase: PutGatewayUseCase,
  ) {}

  async execute(
    deleteGatewayDto: DeleteGatewayDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteGatewayDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Gateway ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putGatewayUseCase to perform the soft delete
      await this.putGatewayUseCase.execute(updateDto);

      return {
        message: `Gateway with id ${deleteGatewayDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /gateways', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Gateway not found.');
      }

      throw error;
    }
  }
}
