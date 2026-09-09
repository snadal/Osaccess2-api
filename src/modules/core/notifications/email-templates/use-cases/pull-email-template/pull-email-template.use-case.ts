import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from 'src/modules/integrations/osadmin/osaccess-default-email-templates/use-cases/osadmin-list-osaccess-default-email-templates/osadmin-list-osaccess-default-email-templates.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
// NOTE: savePinCodeEmailTemplateToDatabase is no longer available
// HTML templates now come complete from DOSAdmin

@Injectable({ scope: Scope.REQUEST })
export class PullEmailTemplateUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
  ) {}

  async execute(): Promise<{
    data: EmailTemplate[];
    inserted: number;
    skipped: number;
    invalid: number;
  }> {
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

    const updateOsaccessDefaultEmailTemplate: EmailTemplate[] = [];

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

        // Resolve body: if empty, skip this template
        // HTML templates now come complete from DOSAdmin, so empty body means invalid template
        const templateBody = item.body?.trim() || null;
        if (!templateBody) {
          this.logger.warn(
            'PullEmailTemplateUseCase',
            `Template ${reference} body is empty, skipping. HTML templates must come from DOSAdmin.`,
          );
          invalid++;
          continue;
        }

        // Convert params from string to JSON schema and save as JSON string
        let paramsSchemaString: string | null = null;
        if (item.params) {
          const paramsSchema = this.parseParamsToSchema(item.params);
          paramsSchemaString = JSON.stringify(paramsSchema);
        }

        const createEntity = emailTemplateRepository.create({
          reference,
          extension: item.extension || null,
          action: item.action || null,
          language: item.language || null,
          version: item.version || '1.0.0',
          subject: item.subject || null,
          name: item.name || null,
          body: templateBody,
          params: paramsSchemaString,
          isDefault: true,
          isActive: true,
        } as Partial<EmailTemplate>);

        const saved = await emailTemplateRepository.save(createEntity);
        inserted++;

        updateOsaccessDefaultEmailTemplate.push(saved);
      } catch (err: any) {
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

  /**
   * Converts a params string (e.g. "<<hotelName>> <<roomNumber>>, <<reservationFrom>>")
   * to a valid JSON schema for validation
   */
  private parseParamsToSchema(paramsString: string): Record<string, any> {
    if (!paramsString?.trim()) {
      return {};
    }

    // Extract variable names from format <<variable>>
    const paramMatches = paramsString.match(/<<([^>]+)>>/g);
    if (!paramMatches || paramMatches.length === 0) {
      return {};
    }

    const schema: Record<string, any> = {};

    // Common type mapping based on variable name
    const typeMap: Record<
      string,
      'string' | 'number' | 'boolean' | 'array' | 'object'
    > = {
      hotelName: 'string',
      roomNumber: 'string',
      reservationFrom: 'string',
      reservationTo: 'string',
      locator: 'string',
      passwordApp: 'string',
      recipientEmail: 'string',
      passcode: 'string',
      passcodes: 'array',
      appUrlIos: 'string',
      appUrlAndroid: 'string',
      upkeyUrl: 'string',
      webAppUrl: 'string',
      descripcion: 'string',
      keyboardPwd: 'string',
    };

    // Common required parameters
    const requiredParams = ['hotelName', 'roomNumber', 'passwordApp'];

    paramMatches.forEach(match => {
      // Extract variable name (without << >>)
      const varName = match.replace(/<<|>>/g, '').trim();

      // If it's a conditional block (<<#passcodes>>), treat it as array
      if (varName.startsWith('#')) {
        const arrayName = varName.substring(1);
        schema[arrayName] = {
          type: 'array',
          required: false,
          description: `Array of ${arrayName}`,
        };
      } else {
        // Normal variable
        schema[varName] = {
          type: typeMap[varName] || 'string',
          required: requiredParams.includes(varName),
          description: `Parameter ${varName}`,
        };
      }
    });

    return schema;
  }
}
