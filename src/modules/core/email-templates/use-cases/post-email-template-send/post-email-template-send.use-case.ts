import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetEmailTemplateUseCase } from 'src/modules/core/email-templates/use-cases/get-email-template/get-email-template.use-case';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { PostEmailTemplateSendDto } from './post-email-template-send.dto';
import {
  generateHtmlEmail,
  renderTemplate,
  resolveTemplateSource,
  sendEmail,
} from './utils/render-email-template.utils';
import {
  validateParamsAgainstSchema,
  TemplateParamsSchema,
} from './utils/validate-params.utils';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateSendUseCase {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<{ data: { name: string }; body: string }> {
    // Extract input values for rendering and delivery
    const { id, content, to } = postEmailTemplateSendDto;

    // Load template from storage
    const templateResponse = await this.getEmailTemplateUseCase.execute({
      id,
    });

    const emailTemplate = templateResponse.data;
    this.logger.info(
      'PostEmailTemplateSendUseCase',
      `Email template retrieved: ${emailTemplate ? (emailTemplate.id ?? emailTemplate.name ?? 'OK') : 'null'}`,
    );

    if (!emailTemplate) {
      throw new NotFoundException('Email template not found.');
    }

    // Validar params si existe esquema en el template
    if (emailTemplate.params) {
      try {
        const paramsSchema: TemplateParamsSchema = JSON.parse(
          emailTemplate.params,
        );
        this.logger.debug(
          'PostEmailTemplateSendUseCase',
          `Validating params against schema for template ${emailTemplate.id}`,
        );
        validateParamsAgainstSchema(content || {}, paramsSchema);
        this.logger.debug(
          'PostEmailTemplateSendUseCase',
          'Params validation passed',
        );
      } catch (error) {
        if (error instanceof BadRequestException) {
          throw error;
        }
        this.logger.warn(
          'PostEmailTemplateSendUseCase',
          `Error parsing or validating params schema: ${error instanceof Error ? error.message : String(error)}`,
        );
        // Si hay error parseando el schema, continuar sin validar (retrocompatibilidad)
      }
    }

    const sourceTemplate = resolveTemplateSource(emailTemplate.body);

    // Render the body content with provided variables
    const renderedBody = renderTemplate(
      this.logger,
      sourceTemplate,
      content || {},
    );

    // Wrap the body inside the email HTML shell
    const htmlEmail = generateHtmlEmail(
      this.logger,
      renderedBody,
      content || {},
    );

    // Send email via AWS SES
    await sendEmail(
      this.postSESSendEmailUseCase,
      this.logger,
      to,
      emailTemplate.subject,
      htmlEmail,
    );

    return {
      data: { name: emailTemplate.name },
      body: `<div>${renderedBody}</div>`,
    };
  }
}
