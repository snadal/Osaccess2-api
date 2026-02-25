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
  renderTemplate,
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

    // Validate params if schema exists in template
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
        // If there's an error parsing the schema, continue without validation (backward compatibility)
      }
    }

    // Ensure template body exists (HTML comes from DOSAdmin and is stored in DB)
    if (!emailTemplate.body || !emailTemplate.body.trim()) {
      throw new BadRequestException(
        'Email template body is empty. Template must have HTML content from database.',
      );
    }

    this.logger.debug(
      'PostEmailTemplateSendUseCase',
      `Using template body from database (length: ${emailTemplate.body.length} chars) for template ${emailTemplate.id}`,
    );

    // Render the HTML template with provided variables
    // The HTML comes complete from DOSAdmin and is stored in the body column of the database
    const renderedHtml = renderTemplate(
      this.logger,
      emailTemplate.body,
      content || {},
    );

    // Send email via AWS SES
    await sendEmail(
      this.postSESSendEmailUseCase,
      this.logger,
      to,
      emailTemplate.subject,
      renderedHtml,
    );

    return {
      data: { name: emailTemplate.name },
      body: renderedHtml,
    };
  }
}
