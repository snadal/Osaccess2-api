import { BadRequestException } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import { type ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { htmlEmailTemplate } from './html-template';

// Renders a template with variables, throwing BadRequestException on errors
export function renderTemplate(
  logger: ConsoleLoggerService,
  template: string,
  variables: Record<string, any>,
): string {
  try {
    return renderTemplateStandalone(logger, template, variables);
  } catch (err) {
    if (err instanceof BadRequestException) {
      throw err;
    }
    logger.warn(
      'PostEmailTemplateSendUseCase',
      `TEMPLATE RENDER ERROR: ${String(err)}`,
    );
    throw new BadRequestException(String(err));
  }
}
// Preprocesses the template to convert <<var>> placeholders to Handlebars syntax
export function preprocessToHandlebars(template: string): string {
  if (!template) {
    return template;
  }
  let out = template;
  out = out.replace(/<<&([\w.]+)>>/g, '{{{$1}}}');
  out = out.replace(/<<#([\w.]+)>>/g, '{{#$1}}');
  out = out.replace(/<<\/([\w.]+)>>/g, '{{/$1}}');
  out = out.replace(/<<([\w.]+)>>/g, '{{$1}}');
  return out;
}
// Renders a template without catching errors, allowing them to propagate as BadRequestException
export function renderTemplateStandalone(
  logger: ConsoleLoggerService,
  template: string,
  variables: Record<string, any> = {},
): string {
  const pre = preprocessToHandlebars(template);
  if (pre !== template) {
    logger.info(
      'PostEmailTemplateSendUseCase',
      'TEMPLATE PREPROCESS: template changed by preprocessToHandlebars',
    );
  }

  // Detect any remaining unsupported placeholders
  const leftovers = Array.from(pre.matchAll(/<<([^>]+)>>/g))
    .slice(0, 10)
    .map(m => m[0]);
  if (leftovers.length > 0) {
    logger.warn(
      'PostEmailTemplateSendUseCase',
      `TEMPLATE LEFTOVERS: ${leftovers.join(', ')}`,
    );
    throw new BadRequestException(
      `placeholders no soportados: ${leftovers.join(', ')}`,
    );
  }

  try {
    const compiled = Handlebars.compile(pre, { strict: true });
    return compiled(variables);
  } catch (err: any) {
    const msg = err?.message || String(err);
    logger.warn(
      'PostEmailTemplateSendUseCase',
      `HANDLEBARS COMPILE ERROR: ${msg}`,
    );
    throw new BadRequestException(`Error compiling template: ${msg}`);
  }
}

/**
 * Generates a full HTML email using the passcodes shell template.
 */
export function generateHtmlEmail(
  logger: ConsoleLoggerService,
  body: string,
  variables: Record<string, any>,
): string {
  // Replace the content placeholder with the rendered body
  const htmlWithContent = htmlEmailTemplate.replace(
    '{{CONTENT_PLACEHOLDER}}',
    body,
  );

  // Render variables defined in the shell template
  try {
    return renderTemplateStandalone(logger, htmlWithContent, variables);
  } catch (err) {
    logger.warn(
      'PostEmailTemplateSendUseCase',
      `Error rendering passcodes template: ${String(err)}`,
    );
    // Fall back to unrendered HTML if rendering fails
    return htmlWithContent;
  }
}

// Utility function to send email via AWS SES with error handling
export async function sendEmail(
  postSESSendEmailUseCase: any,
  logger: ConsoleLoggerService,
  to: string,
  subject: string,
  content: string,
): Promise<void> {
  try {
    await postSESSendEmailUseCase.execute({
      to,
      subject,
      content,
    });
  } catch (error) {
    logger.error(
      'PostEmailTemplateSendUseCase',
      `AWS SES SEND ERROR: ${error instanceof Error ? error.message : String(error)}`,
    );
    throw new BadRequestException(
      `Error sending email: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
