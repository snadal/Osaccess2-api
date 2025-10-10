import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DeleteEmailTemplateDto } from 'src/modules/core/email-template/commands/delete-email-template/delete-email-template.dto';
import { PutEmailTemplateUseCase } from 'src/modules/core/email-template/commands/put-email-template/put-email-template.use-case';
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

      const response = await this.putEmailTemplateUseCase.execute({
        id,
        isActive: false,
      });

      // RESPONSE
      if (!response) {
        throw new NotFoundException('Email template not found.');
      }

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
