import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/get-email-template/get-email-template.use-case';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { PostEmailTemplateSendDto } from './post-email-template-send.dto';
import { renderTemplate, sendEmail } from './utils/render-email-template.utils';
import {
  TemplateParamsSchema,
  validateParamsAgainstSchema,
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
      `Email template retrieved: ${emailTemplate ? `${emailTemplate.id} (${emailTemplate.reference || emailTemplate.name || 'no-ref'}) ext=${emailTemplate.extension}` : 'null'}`,
    );

    if (!emailTemplate) {
      throw new NotFoundException('Email template not found.');
    }

    // Validate params if schema exists in template
    if (emailTemplate.params) {
      this.logger.debug(
        'PostEmailTemplateSendUseCase',
        `Template has params: ${emailTemplate.params.substring(0, 200)}...`,
      );
      try {
        const paramsSchema: TemplateParamsSchema = JSON.parse(
          emailTemplate.params,
        );
        this.logger.debug(
          'PostEmailTemplateSendUseCase',
          `Validating params against schema for template ${emailTemplate.id}. Schema access-keys: ${Object.keys(paramsSchema).join(', ')}`,
        );
        this.logger.debug(
          'PostEmailTemplateSendUseCase',
          `Content params access-keys: ${Object.keys(content || {}).join(', ')}`,
        );
        validateParamsAgainstSchema(content || {}, paramsSchema);
        this.logger.debug(
          'PostEmailTemplateSendUseCase',
          'Params validation passed',
        );
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.error(
            'PostEmailTemplateSendUseCase',
            `Params validation failed: ${error.message}`,
          );
          throw error;
        }
        this.logger.warn(
          'PostEmailTemplateSendUseCase',
          `Error parsing params schema (continuing without validation): ${error instanceof Error ? error.message : String(error)}`,
        );
        // If there's an error parsing the schema, continue without validation (backward compatibility)
      }
    } else {
      this.logger.debug(
        'PostEmailTemplateSendUseCase',
        `Template ${emailTemplate.id} has no params schema - skipping validation`,
      );
    }

    // Ensure template body exists (HTML comes from DOSAdmin and is stored in DB)
    if (!emailTemplate.body?.trim()) {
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
    this.logger.debug(
      'PostEmailTemplateSendUseCase',
      `Rendering HTML template with ${Object.keys(content || {}).length} variables`,
    );

    let renderedHtml: string;
    try {
      renderedHtml = renderTemplate(
        this.logger,
        emailTemplate.body,
        content || {},
      );
      this.logger.debug(
        'PostEmailTemplateSendUseCase',
        `HTML rendered successfully (length: ${renderedHtml.length} chars)`,
      );
    } catch (renderError) {
      this.logger.error(
        'PostEmailTemplateSendUseCase',
        `Error rendering HTML template: ${renderError instanceof Error ? renderError.message : String(renderError)}`,
        renderError instanceof Error ? renderError.stack : undefined,
      );
      throw renderError;
    }

    // Render the subject template with provided variables
    // Subject may contain placeholders like <<hotelName>> or <<&hotel_name>>
    let renderedSubject: string;
    try {
      renderedSubject = emailTemplate.subject
        ? renderTemplate(this.logger, emailTemplate.subject, content || {})
        : emailTemplate.subject || '';
      this.logger.debug(
        'PostEmailTemplateSendUseCase',
        `Rendered subject: "${renderedSubject}" for template ${emailTemplate.id}`,
      );
    } catch (subjectError) {
      this.logger.error(
        'PostEmailTemplateSendUseCase',
        `Error rendering subject: ${subjectError instanceof Error ? subjectError.message : String(subjectError)}`,
      );
      // Use original subject if rendering fails
      renderedSubject = emailTemplate.subject || '';
    }

    // Send email via AWS SES
    this.logger.info(
      'PostEmailTemplateSendUseCase',
      `Sending email to ${to} with subject "${renderedSubject}"`,
    );

    try {
      await sendEmail(
        this.postSESSendEmailUseCase,
        this.logger,
        to,
        renderedSubject,
        renderedHtml,
      );
      this.logger.info(
        'PostEmailTemplateSendUseCase',
        `Email sent successfully to ${to}`,
      );
    } catch (sendError) {
      this.logger.error(
        'PostEmailTemplateSendUseCase',
        `Error sending email via AWS SES: ${sendError instanceof Error ? sendError.message : String(sendError)}`,
        sendError instanceof Error ? sendError.stack : undefined,
      );
      throw sendError;
    }

    return {
      data: { name: emailTemplate.name },
      body: renderedHtml,
    };
  }
}
