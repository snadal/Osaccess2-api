/**
 * DOSAccessService - Comando de Sincronización
 *
 * Objetivo:
 *  - Descargar templates desde DOSAdminService y guardarlos en la BD.
 *  - Evitar duplicados usando el campo `reference`.
 *
 * Flujo resumido:
 *  1. Descargar payload desde DOSAdminService (axios)
 *  2. Iterar `data[]` -> extraer `reference` y demás campos
 *  3. Para cada `reference` comprobar existencia en BD
 *     - si existe -> skipped
 *     - si no existe -> crear nuevo registro (isCustom=false, isDefault=true, version="1.0.0")
 *  4. Retornar estadísticas: fetched, inserted, skipped, errors
 *
 * Mapeo de campos (formato DOSAdminService -> EmailTemplate entity):
 *  - `id` -> `reference`
 *  - `descripcion` -> `description` (completo) y `name` (sin prefijo de idioma)
 *  - `asunto` -> `subject`
 *  - `html` -> `body`
 *  - `tipo` -> `category`:
 *      PASSCODE -> passcode
 *      UPKEY/UPKEYWEBAPP -> ekey
 *      UPKEYEMPLOYEE -> ekey
 *      DAILY_OPENINGS -> notification
 *      PASSCODE_EMPLOYEE -> passcode
 *  - `tipo` -> `userType`:
 *      UPKEYEMPLOYEE/PASSCODE_EMPLOYEE -> employee
 *      Otros -> hotelGuest
 *  - Idioma extraído del prefijo de `descripcion` (ES, EN, FR, DE, PL, IT, UA, CZ, NL, PT)
 *  - `isDefault` -> `isDefault`
 *  - `isCustom` -> `false`
 *  - `version` -> `"1.0.0"`
 */
import { BadRequestException, Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';
import axios from 'axios';

import { EmailTemplate } from '../../entities/email-template.entity';
import { SyncEmailTemplateDto, SyncEmailTemplatesRequestDto, SyncDefaultEmailTemplatesResponseDto } from './sync-email-template.dto';
import { OSADMIN_SERVICE_URL } from 'src/config';

@Injectable({ scope: Scope.REQUEST })
export class SyncEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) { }
  async execute(
    syncRequestDto: SyncEmailTemplatesRequestDto,
  ): Promise<{ data: SyncDefaultEmailTemplatesResponseDto }> {

    
    const osadminUrl = syncRequestDto?.osadminServiceUrl || OSADMIN_SERVICE_URL;

    if (!osadminUrl) {
      throw new BadRequestException('OSAdmin service URL not provided.');
    }

    const url = `${osadminUrl.replace(/\/$/, '')}/api/v1/email-templates/defaults`;

    let items: any[] = [];
    try {
      const resp = await axios.get(url);
      items = Array.isArray(resp.data?.data) ? resp.data.data : [];
    } catch (error: any) {
      this.logger.warn('SYNC /email-templates/sync - download failed', error?.message);
      throw new NotFoundException('Could not fetch default email templates from OSAdmin.');
    }

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    let fetched = items.length;
    let inserted = 0;
    let skipped = 0;
    let updated = 0;
    let invalid = 0;

    for (const item of items) {
      try {
        const reference = item?.reference || item?.id;
        if (!reference) {
          invalid++;
          continue;
        }

        const existing = await emailTemplateRepository.findOne({ where: { reference } });
        if (existing) {
          skipped++;
          continue;
        }

        const entity = emailTemplateRepository.create({
          reference: reference,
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

        await emailTemplateRepository.save(entity as EmailTemplate);
        inserted++;
      } catch (err) {
        this.logger.warn('SYNC /email-templates/sync - item failed', err?.message);
        invalid++;
      }
    }

    const result: SyncDefaultEmailTemplatesResponseDto = {
      fetched,
      inserted,
      skipped,
      updated,
      invalid,
    };

    return { data: result };
  }
}
