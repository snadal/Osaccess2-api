import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeletePermissionDto } from 'src/modules/core/permission/commands/delete-permission/delete-permission.dto';
import { PutPermissionUseCase } from 'src/modules/core/permission/commands/put-permission/put-permission.use-case';

@Injectable()
export class DeletePermissionUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putPermissionUseCase: PutPermissionUseCase,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deletePermissionDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('Permission ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putPermissionUseCase to perform the soft delete
      await this.putPermissionUseCase.execute(updateDto);

      return {
        message: `Permission with id ${deletePermissionDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /permissions', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Permission not found.');
      }

      throw error;
    }
  }
}
