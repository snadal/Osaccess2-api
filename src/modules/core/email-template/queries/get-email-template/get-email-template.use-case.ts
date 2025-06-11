import { BadRequestException, Injectable, Scope } from '@nestjs/common';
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
      const { id } = getEmailTemplateDto;

      if (!id) {
        throw new BadRequestException(
          'No identifier was provided. Please provide id.',
        );
      }

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

      const queryBuilder = emailTemplateRepository.findOneBy({ id });
      if (!id) {
        throw new BadRequestException('Not found. Please provide a valid  id.');
      }

      return queryBuilder;
    } catch (error) {
      throw error;
    }
  }
}
