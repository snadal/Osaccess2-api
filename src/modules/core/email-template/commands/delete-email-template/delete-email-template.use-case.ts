import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteEmailTemplateDto } from './delete-email-template.dto';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateUseCase } from '../../queries/get-email-template/get-email-template.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteEmailTemplateUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  async execute(
    deleteEmailTemplateDto: DeleteEmailTemplateDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteEmailTemplateDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Email template ID is required.');
      }

      // VALIDATE EMAIL TEMPLATE EXISTS

      const emailTemplate = await this.getEmailTemplateUseCase.execute({
        id,
      });

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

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
