import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { DeleteUserDto } from 'src/modules/core/user/commands/delete-user/delete-user.dto';
import { PutUserUseCase } from 'src/modules/core/user/commands/put-user/put-user.use-case';

@Injectable()
export class DeleteUserUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putUserUseCase: PutUserUseCase,
  ) {}

  async execute(deleteUserDto: DeleteUserDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteUserDto;

      // INPUT VALIDATION
      if (!id) {
        throw new BadRequestException('User ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putUserUseCase to perform the soft delete
      await this.putUserUseCase.execute(updateDto);

      return {
        message: `User with id ${deleteUserDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /users', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('User not found.');
      }

      throw error;
    }
  }
}
