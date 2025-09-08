import { Injectable, Scope, BadRequestException, Inject } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteEmailTemplateDto } from './delete-email-template.dto';
import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateUseCase } from '../../queries/get-email-template/get-email-template.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  async execute(
    deleteEmailTemplateDto: DeleteEmailTemplateDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deleteEmailTemplateDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `Email template ID is required.${this.request.requestId}`,
        );
      }

      // VALIDATE EMAIL TEMPLATE EXISTS

      const emailTemplate = await this.getEmailTemplateUseCase.execute({
        id,
      });

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.repositoryService.getRepository(EmailTemplate);

      // SOFT DELETE EMAIL TEMPLATE

      emailTemplate.isActive = false;
      await emailTemplateRepository.save(emailTemplate);

      // RESPONSE

      return {
        message: `Email template with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /email-templates', error.message);
      throw error;
    }
  }
}
