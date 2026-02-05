import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from 'src/modules/integrations/osadmin/osaccess-default-email-templates/use-cases/osadmin-list-osaccess-default-email-templates/osadmin-list-osaccess-default-email-templates.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PullEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
  ) {}

  async execute(): Promise<any> {
    // Call function to get templates from OSADMIN
    let osaccessDefaultEmailTemplateResponse: any;

    try {
      osaccessDefaultEmailTemplateResponse =
        await this.osadminListOsaccessDefaultEmailTemplatesUseCase.execute();
    } catch (error: any) {
      this.logger.warn(
        'SYNC /email-templates - pull default templates failed',
        error?.message,
      );
      throw new NotFoundException(
        'Could not fetch default email templates from OSAdmin.',
      );
    }

    // Extract data array from JSON
    const templatesItems: any[] = Array.isArray(
      osaccessDefaultEmailTemplateResponse?.data,
    )
      ? osaccessDefaultEmailTemplateResponse.data
      : [];

    if (templatesItems.length === 0) {
      throw new NotFoundException(
        'No email templates found in response from OSAdmin.',
      );
    }

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    let inserted = 0;
    let skipped = 0;
    let invalid = 0;

    let updateOsaccessDefaultEmailTemplate: EmailTemplate[] = [];

    for (const item of templatesItems) {
      try {
        const reference = item?.reference;
        if (!reference) {
          invalid++;
          continue;
        }

        const existing = await emailTemplateRepository.findOne({
          where: { reference },
        });
        if (existing) {
          skipped++;
          continue;
        }

        const createEntity = emailTemplateRepository.create({
          reference,
          extension: item.extension || null,
          action: item.action || null,
          language: item.language || null,
          version: item.version || '1.0.0',
          subject: item.subject || null,
          name: item.name || null,
          body: item.body || null,
          isDefault: true,
          isActive: true,
        } as Partial<EmailTemplate>);

        const saved = await emailTemplateRepository.save(createEntity);
        inserted++;

        updateOsaccessDefaultEmailTemplate.push(saved);
      } catch (err) {
        this.logger.warn('SYNC /email-template - item failed', err?.message);
        invalid++;
      }
    }

    return {
      data: updateOsaccessDefaultEmailTemplate,
      inserted: inserted,
      skipped: skipped,
      invalid: invalid,
    };
  }
}
