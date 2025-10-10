import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { EmailTemplate } from 'src/modules/core/email-template/entities/email-template.entity';
import { GetEmailTemplateDto } from 'src/modules/core/email-template/queries/get-email-template/get-email-template.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(
    getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<{ data: EmailTemplate }> {
    // INPUT DESTRUCTURE

    const { id, reference, fields } = getEmailTemplateDto;

    // INPUT VALIDATION
    if (!id && !reference) {
      throw new BadRequestException(
        `No identifier was provided. Please provide id or reference. `,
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
      throw new NotFoundException(`Email template not found.`);
    }

    // RESPONSE

    return { data: emailTemplate };
  }
}
