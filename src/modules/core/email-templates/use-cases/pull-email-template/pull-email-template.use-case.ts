import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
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
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
  ) { }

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

        // Resolver el body: si está vacío, saltar este template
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

        // Convertir params de string a esquema JSON y guardarlo como string JSON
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
   * Convierte un string de params (ej: "<<hotelName>> <<roomNumber>>, <<reservationFrom>>")
   * a un esquema JSON válido para validación
   */
  private parseParamsToSchema(paramsString: string): Record<string, any> {
    if (!paramsString || !paramsString.trim()) {
      return {};
    }

    // Extraer nombres de variables del formato <<variable>>
    const paramMatches = paramsString.match(/<<([^>]+)>>/g);
    if (!paramMatches || paramMatches.length === 0) {
      return {};
    }

    const schema: Record<string, any> = {};

    // Mapeo de tipos comunes basado en el nombre de la variable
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
      passcode: 'string',
      passcodes: 'array',
      appUrlIos: 'string',
      appUrlAndroid: 'string',
      descripcion: 'string',
      keyboardPwd: 'string',
    };

    // Parámetros requeridos comunes
    const requiredParams = ['hotelName', 'roomNumber', 'passwordApp'];

    paramMatches.forEach(match => {
      // Extraer el nombre de la variable (sin << >>)
      const varName = match.replace(/<<|>>/g, '').trim();

      // Si es un bloque condicional (<<#passcodes>>), tratarlo como array
      if (varName.startsWith('#')) {
        const arrayName = varName.substring(1);
        schema[arrayName] = {
          type: 'array',
          required: false,
          description: `Array de ${arrayName}`,
        };
      } else {
        // Variable normal
        schema[varName] = {
          type: typeMap[varName] || 'string',
          required: requiredParams.includes(varName),
          description: `Parámetro ${varName}`,
        };
      }
    });

    return schema;
  }
}
