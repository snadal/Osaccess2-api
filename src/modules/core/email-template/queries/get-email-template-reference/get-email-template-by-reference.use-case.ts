import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateByReferenceDto } from './get-email-template-by-reference.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateByReferenceUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    getEmailTemplateByReferenceDto: GetEmailTemplateByReferenceDto,
  ): Promise<any> {
    try {
      const { reference } = getEmailTemplateByReferenceDto;

      if (!reference) {
        throw new BadRequestException(
          'No identifier was provided. Please provide id.',
        );
      }

      const referenceTemplateRepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

      const referenceBuilder = referenceTemplateRepository.findOneBy({
        reference,
      });

      if (!reference) {
        throw new BadRequestException(
          'Not found. Please provide a valid  reference.',
        );
      }

      return referenceBuilder;
    } catch (error) {
      throw error;
    }
  }
}
