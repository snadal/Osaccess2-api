import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteEmailTemplateDto } from './delete-email-template.dto';
import { PutEmailTemplateUseCase } from '../put-email-template/put-email-template.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable()
export class DeleteEmailTemplateUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly putEmailTemplateUseCase: PutEmailTemplateUseCase,
  ) {}

  async execute(
    deleteEmailTemplateDto: DeleteEmailTemplateDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteEmailTemplateDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Email Template ID is required');
      }

      // Prepare update DTO for soft delete
      const updateDto = {
        id,
        isActive: false,
      };

      // Use putEmailTemplateUseCase to perform the soft delete
      await this.putEmailTemplateUseCase.execute(updateDto);

      return {
        message: `Email template with id ${deleteEmailTemplateDto.id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /email-template', error.message);

      // If it's a NotFoundException, throw with delete-specific message
      if (error.name === 'NotFoundException') {
        throw new NotFoundException('Email template not found.');
      }

      throw error;
    }
  }
}
