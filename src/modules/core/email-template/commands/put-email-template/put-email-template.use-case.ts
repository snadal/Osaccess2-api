import {
  Injectable,
  NotFoundException,
  ConflictException,
  Scope,
} from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { PutEmailTemplateDto } from './put-email-template.dto';

@Injectable({ scope: Scope.REQUEST })
export class PutEmailTemplateUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    putEmailTemplateDto: PutEmailTemplateDto,
  ): Promise<EmailTemplate> {
    try {
      const emailTemplaterepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

      const existingEmailTemplate = await emailTemplaterepository.findOneBy({
        id: putEmailTemplateDto.id,
      });

      if (!existingEmailTemplate) {
        throw new NotFoundException(
          `EmailTemplate with ID ${putEmailTemplateDto.id} not found.`,
        );
      }

      // Validación de unicidad si cambian reference o version
      if (
        (putEmailTemplateDto.reference &&
          putEmailTemplateDto.reference !== existingEmailTemplate.reference) ||
        (putEmailTemplateDto.version &&
          putEmailTemplateDto.version !== existingEmailTemplate.version)
      ) {
        const conflict = await emailTemplaterepository.findOneBy({
          reference:
            putEmailTemplateDto.reference ?? existingEmailTemplate.reference,
          version: putEmailTemplateDto.version ?? existingEmailTemplate.version,
        });

        if (conflict && conflict.id !== putEmailTemplateDto.id) {
          throw new ConflictException(
            `Another template with reference "${putEmailTemplateDto.reference}" and version "${putEmailTemplateDto.version}" already exists.`,
          );
        }
      }

      const updated = emailTemplaterepository.merge(
        existingEmailTemplate,
        putEmailTemplateDto,
      );
      return await emailTemplaterepository.save(updated);
    } catch (error) {
      throw error;
    }
  }
}
