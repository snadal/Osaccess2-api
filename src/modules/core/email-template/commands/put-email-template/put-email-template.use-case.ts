import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { PutEmailTemplateDto } from './put-email-template.dto';
import { GetEmailTemplateUseCase } from '../../queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateListUseCase } from '../../queries/get-email-template-list/get-email-template-list.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable()
export class PutEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    private readonly getEmailTemplateListUseCase: GetEmailTemplateListUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    putEmailTemplateDto: PutEmailTemplateDto,
  ): Promise<EmailTemplate> {
    try {
      // INPUT DESTRUCTURE

      const { id, ...updateData } = putEmailTemplateDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id.`,
        );
      }

      // GET EXISTING EMAIL TEMPLATE

      let existingEmailTemplate: EmailTemplate;
      try {
        const response = await this.getEmailTemplateUseCase.execute({
          id,
        });
        existingEmailTemplate = response.data;
      } catch (error) {
        this.logger.warn('PUT /email-templates', error.message);
        throw new NotFoundException(`EmailTemplate with ID ${id} not found. `);
      }

      // VALIDATE ISACTIVE STATE

      if (updateData.isActive !== undefined) {
        if (updateData.isActive === existingEmailTemplate.isActive) {
          throw new BadRequestException(
            `EmailTemplate is already ${updateData.isActive ? 'active' : 'inactive'}.`,
          );
        }
      }

      // REFERENCE CONFLICT VALIDATION

      if (
        updateData.reference &&
        updateData.reference !== existingEmailTemplate.reference
      ) {
        const existingEmailTemplateReference =
          await this.getEmailTemplateListUseCase.execute({
            reference: updateData.reference,
          });

        if (existingEmailTemplateReference.data.length > 0) {
          throw new ConflictException(
            `EmailTemplate with reference "${updateData.reference}" already exists. `,
          );
        }
      }

      // CHECK THAT THERE IS DATA TO UPDATE

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException(`No data was provided for updating.`);
      }

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.repositoryService.getRepository(EmailTemplate);

      // UPDATE

      const updatedEmailTemplate = await emailTemplateRepository.save({
        ...existingEmailTemplate,
        ...updateData,
      } as EmailTemplate);

      // RESPONSE

      return updatedEmailTemplate;
    } catch (error) {
      throw error;
    }
  }
}
