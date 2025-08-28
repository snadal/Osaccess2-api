import {
  Injectable,
  ConflictException,
  Scope,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { PutEmailTemplateDto } from './put-email-template.dto';
import { GetEmailTemplateUseCase } from '../../queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateListUseCase } from '../../queries/get-email-template-list/get-email-template-list.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PutEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    private readonly getEmailTemplateListUseCase: GetEmailTemplateListUseCase,
  ) {}

  async execute(
    putEmailTemplateDto: PutEmailTemplateDto,
  ): Promise<EmailTemplate> {
    try {
      // INPUT DESTRUCTURE

      const { id, reference, ...rest } = putEmailTemplateDto;

      // INPUT VALIDATION

      if (!id && !reference) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id or reference.${this.request.requestId}`,
        );
      }

      // GET EMAIL TEMPLATE

      const existingEmailTemplate = await this.getEmailTemplateUseCase.execute({
        id,
        reference,
      });

      // CONFLICT VALIDATION

      if (reference && reference !== existingEmailTemplate.reference) {
        const existingEmailTemplateReference =
          await this.getEmailTemplateListUseCase.execute({
            reference,
          });

        if (existingEmailTemplateReference.data.length > 0) {
          throw new ConflictException(
            `Another template with reference "${reference}" already exists. ${this.request.requestId}`,
          );
        }
      }

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.repositoryService.getRepository(EmailTemplate);

      // UPDATE

      const updatedEmailTemplate = await emailTemplateRepository.save({
        ...existingEmailTemplate,
        ...rest,
      });

      // RESPONSE

      return updatedEmailTemplate;
    } catch (error) {
      throw error;
    }
  }
}
