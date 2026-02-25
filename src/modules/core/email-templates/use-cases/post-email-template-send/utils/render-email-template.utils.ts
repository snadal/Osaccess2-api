import { BadRequestException } from '@nestjs/common';
import * as Handlebars from 'handlebars';
import { type ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

// NOTE: htmlEmailTemplate is no longer used since HTML comes complete from DOSAdmin
// import { htmlEmailTemplate } from './html-template';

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

// NOTE: generateHtmlEmail is no longer needed since HTML comes complete from DOSAdmin
// The HTML template already includes all the structure, we just render variables

// NOTE: resolveTemplateSource is no longer needed since body always comes from DOSAdmin
// export function resolveTemplateSource(templateBody?: string | null): string {
//   const normalizedTemplateBody = templateBody?.trim();
//   if (normalizedTemplateBody) {
//     return normalizedTemplateBody;
//   }
//   return savePinCodeEmailTemplateToDatabase();
// }

// NOTE: isFullHtmlDocument is no longer needed
// function isFullHtmlDocument(content: string): boolean {
//   if (!content) {
//     return false;
//   }
//   return /<html[\s>]/i.test(content) && /<body[\s>]/i.test(content);
// }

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

// NOTE: savePinCodeEmailTemplateToDatabase is no longer needed
// HTML templates now come from DOSAdmin and are stored in the body column
// export function savePinCodeEmailTemplateToDatabase() {
//   return `...`;
// }
