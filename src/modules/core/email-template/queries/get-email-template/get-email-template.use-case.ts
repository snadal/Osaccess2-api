import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { GetEmailTemplateDto } from './get-email-template.dto';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getEmailTemplateDto: GetEmailTemplateDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { id, reference, fields } = getEmailTemplateDto;
      45;
      // INPUT VALIDATION

      if (!id && !reference) {
        throw new BadRequestException(
          `No identifier was provided. Please provide id or reference. ${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.repositoryService.getRepository(EmailTemplate);

      // QUERY BUILDER

      const queryBuilder =
        emailTemplateRepository.createQueryBuilder('EmailTemplate');

      // FILTERS

      if (id) {
        queryBuilder.where('EmailTemplate.id = :id', { id });
      }
      if (reference) {
        queryBuilder.orWhere('EmailTemplate.reference = :reference', {
          reference,
        });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `EmailTemplate.${field}`);
        queryBuilder.select(selectedFields);
      }

      // QUERY EXECUTION

      const emailTemplate = await queryBuilder.getOne();

      if (!emailTemplate) {
        throw new NotFoundException(
          `Email template not found. ${this.request.requestId}`,
        );
      }

      // RESPONSE

      return emailTemplate;
    } catch (error) {
      throw error;
    }
  }
}
