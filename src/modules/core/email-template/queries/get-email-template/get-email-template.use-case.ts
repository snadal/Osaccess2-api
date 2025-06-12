import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { GetEmailTemplateDto } from './get-email-template.dto';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getEmailTemplateDto: GetEmailTemplateDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { id, fields, include } = getEmailTemplateDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          'No identifier was provided. Please provide id.',
        );
      }

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

      // QUERY BUILDER

      const queryBuilder =
        emailTemplateRepository.createQueryBuilder('EmailTemplate');

      // FILTERS

      if (id) {
        queryBuilder.where('EmailTemplate.id = :id', { id });
      }

      // FIELDS

      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `EmailTemplate.${field}`);
        queryBuilder.select(selectedFields);
      }

      // RELATIONS

      /* if (include?.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`EmailTemplate.${relation}`, relation);
        }
      } */

      // QUERY EXECUTION

      const emailTemplate = await queryBuilder.getOne();

      if (!emailTemplate) {
        throw new NotFoundException('Email template not found.');
      }

      // RESPONSE

      return emailTemplate;
    } catch (error) {
      throw error;
    }
  }
}
