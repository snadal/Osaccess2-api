import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
  EmailTemplate,
} from '../../entities/email-template.entity';
import {
  TemplateParamsSchema,
  validateParamsAgainstSchema,
} from '../post-email-template-send/utils/validate-params.utils';
import { SelectEmailTemplateAndSendDto } from './select-email-template-and-send.dto';

/**
 * Middleware de selección de plantillas de email.
 *
 * Selecciona automáticamente la plantilla de email adecuada según extensión, acción
 * y opcionalmente idioma y versión. Solo realiza selección y validación,
 * NO envía el email. El envío real lo gestiona el caso de uso invocador.
 */
@Injectable({ scope: Scope.REQUEST })
export class SelectEmailTemplateAndSendUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    selectEmailTemplateAndSendDto: SelectEmailTemplateAndSendDto,
  ): Promise<{
    template: EmailTemplate;
    validatedParams: Record<string, any>;
  }> {
    const { language, extension, action, version, params } =
      selectEmailTemplateAndSendDto;

    this.logger.info(
      'SelectEmailTemplateAndSendUseCase',
      `Selecting email template: extension=${extension}, action=${action}, language=${language || 'any'}, version=${version || 'latest'}`,
    );

    // Select template by extension, action, optional language and optional version
    // If language is not provided, searches for any available template
    // If version is not provided, selects the latest version
    const selectedTemplate = await this.selectTemplateByCriteria(
      extension,
      action,
      language,
      version,
    );

    this.logger.info(
      'SelectEmailTemplateAndSendUseCase',
      `Email template selected: ${selectedTemplate.id} - ${selectedTemplate.name} (language: ${selectedTemplate.language || 'not set'})`,
    );

    // Validate params against template schema (only if params are provided)
    // Note: If params is empty (e.g. {}), validation is skipped because they will be built later
    // Real validation will occur in PostEmailTemplateSendUseCase with final params
    let validatedParams = params;
    const hasParams = params && Object.keys(params).length > 0;

    if (selectedTemplate.params && hasParams) {
      this.logger.debug(
        'SelectEmailTemplateAndSendUseCase',
        `Validating params against schema for template ${selectedTemplate.id}`,
      );
      try {
        const paramsSchema: TemplateParamsSchema = JSON.parse(
          selectedTemplate.params,
        );
        validateParamsAgainstSchema(params, paramsSchema);
        this.logger.debug(
          'SelectEmailTemplateAndSendUseCase',
          'Params validation passed',
        );
        validatedParams = params; // Params ya validados
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.error(
            'SelectEmailTemplateAndSendUseCase',
            `Params validation failed: ${error.message}`,
          );
          throw error;
        }
        this.logger.warn(
          'SelectEmailTemplateAndSendUseCase',
          `Error parsing params schema: ${error instanceof Error ? error.message : String(error)}`,
        );
        // If schema parsing fails, continue without validation (backward compatibility)
        validatedParams = params;
      }
    } else if (!hasParams) {
      this.logger.debug(
        'SelectEmailTemplateAndSendUseCase',
        `Params are empty - skipping validation (params will be validated later in PostEmailTemplateSendUseCase)`,
      );
    } else {
      this.logger.debug(
        'SelectEmailTemplateAndSendUseCase',
        `No params schema defined for template ${selectedTemplate.id}, skipping validation`,
      );
    }

    // Return selected template and validated params
    // Email sending is managed by the invoking use case
    return {
      template: selectedTemplate,
      validatedParams,
    };
  }

  /**
   * Selects a template by extension, action, optional language and optional version.
   * If language is not provided, searches for any available template.
   * If version is not provided, selects the latest version.
   */
  private async selectTemplateByCriteria(
    extension: EMAIL_TEMPLATE_EXTENSION_ENUM,
    action: EMAIL_TEMPLATE_ACTION_ENUM,
    language?: LANG_ENUM,
    version?: string,
  ): Promise<EmailTemplate | null> {
    // REPOSITORIO
    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // Build query: search by extension, action and optional language
    const queryBuilder =
      emailTemplateRepository.createQueryBuilder('emailTemplate');

    queryBuilder.where('emailTemplate.extension = :extension', {
      extension,
    });
    queryBuilder.andWhere('emailTemplate.action = :action', { action });

    // If language is provided, filter by that language; otherwise, search for any template
    if (language) {
      queryBuilder.andWhere('emailTemplate.language = :language', { language });
    }

    if (version) {
      queryBuilder.andWhere('emailTemplate.version = :version', { version });
    }

    // ACTIVE FILTER
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'emailTemplate',
    });

    // EXECUTION
    const templates = await queryBuilder.getMany();

    if (!templates || templates.length === 0) {
      const languagePart = language ? `, language ${language}` : '';
      const identifier = version
        ? `extension ${extension}, action ${action}${languagePart}, version ${version}`
        : `extension ${extension}, action ${action}${languagePart}`;

      throw new NotFoundException(
        `Email template with ${identifier} not found.`,
      );
    }

    // Selection: if version is specified, use first match; otherwise, choose the latest
    const selectedTemplate = version
      ? templates[0]
      : templates.reduce((latest, current) => {
          const cmp = this.compareVersionStrings(
            current.version,
            latest.version,
          );

          if (cmp !== 0) {
            return cmp > 0 ? current : latest;
          }

          return current.id > latest.id ? current : latest;
        });

    return selectedTemplate;
  }

  // /**
  //  * Genera la referencia de plantilla en base a parámetros.
  //  * Formato: {EXTENSION}-{ACTION}-{LANGUAGE}-{VERSION}
  //  * Ejemplo: STAFF-SEND_PIN_CODES-ES-1
  //  */
  // private generateTemplateReference(
  //   extension: string,
  //   action: string,
  //   language: string,
  //   version?: string,
  // ): string {
  //   const parts = [extension, action, language];
  //   if (version) {
  //     parts.push(version);
  //   }
  //   return parts.join('-');
  // }

  /**
   * Compara dos cadenas de versión.
   * Retorna: 1 si firstVersion > secondVersion, -1 si firstVersion < secondVersion, 0 si son iguales
   */
  private compareVersionStrings(
    firstVersion?: string,
    secondVersion?: string,
  ): number {
    const firstParts = this.extractVersionParts(firstVersion);
    const secondParts = this.extractVersionParts(secondVersion);
    const maxLength = Math.max(firstParts.length, secondParts.length);

    for (let i = 0; i < maxLength; i++) {
      const first = firstParts[i] ?? 0;
      const second = secondParts[i] ?? 0;

      if (first > second) {
        return 1;
      }
      if (first < second) {
        return -1;
      }
    }

    return 0;
  }

  /**
   * Extrae las partes numéricas de una cadena de versión
   */
  private extractVersionParts(version?: string): number[] {
    const parts = version?.match(/\d+/g);
    if (!parts || parts.length === 0) {
      return [0];
    }
    return parts.map(p => Number(p));
  }
}
