import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { GetEmailTemplateUseCase } from '../../queries/get-email-template/get-email-template.use-case';
import { PostEmailTemplateSendDto } from './post-email-template-send.dto';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { extractSchemaFromTemplate } from './utils/handlebars-schema.util';

import * as Handlebars from 'handlebars';
import {
  SchemaValidationError,
  validateContentAgainstSchema,
} from './utils/schema-validate.util';
import { PostSESSendEmailUseCase } from 'src/modules/integration/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { EmailTemplate } from '../../entities/email-template.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateSendUseCase {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<{ data: { name: string }; body: string }> {
    try {
      const { id, content, to } = postEmailTemplateSendDto;

      // Get email template
      const templateResponse = await this.getEmailTemplateUseCase.execute({
        id,
      });
      const emailTemplate = templateResponse.data;

      if (!emailTemplate) {
        throw new NotFoundException('Email template not found.');
      }

      // Validate content against template schema
      const templateSchema = extractSchemaFromTemplate(emailTemplate.body);
      this.validateContent(templateSchema, content ?? {});

      // Render template with variables
      const renderedBody = this.renderTemplate(
        emailTemplate.body,
        content || {},
      );

      // Generate complete HTML email
      const htmlEmail = this.generateHtmlEmail(renderedBody);

      // Send email via AWS SES
      await this.sendEmail(to, emailTemplate.subject, htmlEmail);

      return {
        data: { name: emailTemplate.name },
        body: `<div>${renderedBody}</div>`,
      };
    } catch (error) {
      this.logger.warn(
        'SEND EMAIL TEMPLATE /email-templates/send',
        error.message,
      );
      throw error;
    }
  }

  /**
   * Validates content against template schema
   */
  private validateContent(schema: any, content: Record<string, any>): void {
    try {
      validateContentAgainstSchema(schema, content, '', {
        allowExtraProps: false,
      });
    } catch (error) {
      if (error instanceof SchemaValidationError) {
        const validationMessage = [
          error.details.missing.length
            ? `Missing: ${error.details.missing.join(', ')}`
            : null,
          error.details.typeErrors.length
            ? `Invalid types: ${error.details.typeErrors.join(' | ')}`
            : null,
          error.details.extra.length
            ? `Unused in template: ${error.details.extra.join(', ')}`
            : null,
        ]
          .filter(Boolean)
          .join(' — ');
        throw new BadRequestException(
          `Invalid content for template: ${validationMessage}`,
        );
      }
      throw error;
    }
  }

  /**
   * Renders template with Handlebars
   */
  private renderTemplate(
    template: string,
    variables: Record<string, any>,
  ): string {
    try {
      const compiledTemplate = Handlebars.compile(template, { strict: true });
      return compiledTemplate(variables);
    } catch (error) {
      this.logger.warn(
        'HANDLEBARS RENDER ERROR',
        `Error rendering template: ${error.message}`,
      );
      throw new BadRequestException(
        `Error rendering template: ${error.message}`,
      );
    }
  }

  /**
   * Generates clean HTML email template
   */
  private generateHtmlEmail(body: string): string {
    return `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
            .email-container { max-width: 600px; background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1); }
            .header { background: #007bff; color: #fff; text-align: center; padding: 10px 0; font-size: 20px; font-weight: bold; border-radius: 8px 8px 0 0; }
            .content { padding: 20px; font-size: 16px; color: #333; }
            .footer { text-align: center; font-size: 14px; color: #777; padding: 10px; }
            .btn { display: inline-block; padding: 10px 15px; background: #007bff; color: #fff; text-decoration: none; border-radius: 5px; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">OSAccess 2.0 - Notification</div>
            <div class="content">
              <h2>Welcome</h2>
              <p>OSAccess 2</p>
              <div>${body}</div>
              <p>Click the button below to learn more:</p>
              <a class="btn" href="https://osaccess.com">Visit OSAccess 2.0</a>
            </div>
            <div class="footer">Thank you for using OSAccess 2.0!</div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Sends email via AWS SES
   */
  private async sendEmail(
    to: string,
    subject: string,
    content: string,
  ): Promise<void> {
    try {
      await this.postSESSendEmailUseCase.execute({
        to,
        subject,
        content,
      });
    } catch (error) {
      this.logger.error(
        'AWS SES SEND ERROR',
        `Error sending email: ${error.message}`,
      );
      throw new BadRequestException(`Error sending email: ${error.message}`);
    }
  }
}
