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
import { passcodesEmailTemplate } from './utils/passcodes-template/html/passcodes-email.template';
import * as Handlebars from 'handlebars';



/*
* PostEmailTemplateSendUseCase
 * 
 * OBJETIVO: Enviar emails usando templates almacenados en BD con variables personalizadas
 *
 * 
 * PROBLEMAS:
 * - Handlebars es una librería pesada para algo simple
 * - El esquema AST y validación son complejidad innecesaria
 * - Los templates con {{var}} son confusos (se parece a lógica)
 * 
 * FLUJO DESEADO (MÁS SIMPLE):
 * 1. Obtiene template de BD: "<p>Hola <<name>>, bienvenido a <<hotel_name>></p>"
 * 2. Solo reemplaza <<var>> por el valor usando regex simple
 * 3. (OPCIONAL) Validar que las variables existan
 * 4. Envuelve en HTML con estilos
 * 5. Envía por AWS SES
 * 6. Retorna body renderizado
 * 
 * CAMBIOS A HACER:
 * 1. Usar <<variable>> en lugar de {{variable}} en los templates de BD
 * 2. Reemplazar renderTemplate() con una función usando regex
 * 3. Eliminar validación compleja (o hacerla simple)
 * 4. Eliminar imports de Handlebars, extractSchemaFromTemplate, validateContentAgainstSchema
 * 
 * EJEMPLO REAL:
 * Input:
 *   - template: "<p>Hola <<name>>, hotel: <<hotel_name>></p>"
 *   - content: { name: "Juan", hotel_name: "Hotel Royal" }
 * Output (si se devuelve directamente):
 *   - "<p>Hola Juan, hotel: Hotel Royal</p>"
 * Output (envuelto en HTML):
 *   - "<html>...<div class='content'><div><p>Hola Juan, hotel: Hotel Royal</p></div></div>...</html>"
 */

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateSendUseCase {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    private readonly logger: ConsoleLoggerService,
  ) { }

  async execute(postEmailTemplateSendDto: PostEmailTemplateSendDto): Promise<{ data: { name: string }; body: string }> {

    // PASO 1: Extrae los datos de entrada
    // Recibe: id (template), content (variables a reemplazar), to (email destino)
    const { id, content, to } = postEmailTemplateSendDto;

    // PASO 2: Obtiene el template HTML de la BD
    // Ejemplo: "<p>Hola <<name>>, bienvenido a <<hotel_name>></p>"
    const templateResponse = await this.getEmailTemplateUseCase.execute({
      id,
    });

    const emailTemplate = templateResponse.data;
    this.logger.info(
      'PostEmailTemplateSendUseCase',
      `Email template retrieved: ${emailTemplate ? emailTemplate.id ?? emailTemplate.name ?? 'OK' : 'null'}`,
    );

    if (!emailTemplate) {
      throw new NotFoundException('Email template not found.');
    }

    // PASO 3: [INNECESARIO - ELIMINAR] 
    // Extrae esquema (estructura de variables) del template usando Handlebars AST
    // Esto es complejo y no lo necesitamos, usaremos simple replace con regex
    // const templateSchema = extractSchemaFromTemplate(emailTemplate.body);
    // this.validateContent(templateSchema, content ?? {});



    // PASO 4: [CAMBIAR] Renderiza reemplazando <<variables>> por valores
    const renderedBody = this.renderTemplate(emailTemplate.body, content || {});

    // PASO 5: Envuelve en HTML completo para enviar por email
    const htmlEmail = this.generateHtmlEmail(renderedBody, content || {});

    // PASO 6: Envía por AWS SES
    await this.sendEmail(to, emailTemplate.subject, htmlEmail);

    // PASO 7: Retorna el body ya renderizado (con variables reemplazadas)
    // El usuario así puede envolver en otro HTML si quiere: <div>${body}</div>
    return {
      data: { name: emailTemplate.name },
      body: `<div>${renderedBody}</div>`,
    };
  }



  private renderTemplate(
    template: string,
    variables: Record<string, any>,
  ): string {
    try {
      return this.renderTemplateStandalone(template, variables);
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      this.logger.warn(
        'PostEmailTemplateSendUseCase',
        `TEMPLATE RENDER ERROR: ${String(err)}`,
      );
      throw new BadRequestException(String(err));
    }
  }

  private preprocessToHandlebars(template: string): string {
    if (!template) return template;
    let out = template;
    out = out.replace(/<<&([\w.]+)>>/g, '{{{$1}}}');
    out = out.replace(/<<#([\w.]+)>>/g, '{{#$1}}');
    out = out.replace(/<<\/([\w.]+)>>/g, '{{/$1}}');
    out = out.replace(/<<([\w.]+)>>/g, '{{$1}}');
    return out;
  }

  private renderTemplateStandalone(
    template: string,
    variables: Record<string, any> = {},
  ): string {
    const pre = this.preprocessToHandlebars(template);
    if (pre !== template) {
      this.logger.info(
        'PostEmailTemplateSendUseCase',
        'TEMPLATE PREPROCESS: template changed by preprocessToHandlebars',
      );
    }

    // detect remaining unsupported placeholders
    const leftovers = Array.from(pre.matchAll(/<<([^>]+)>>/g)).slice(0, 10).map(m => m[0]);
    if (leftovers.length > 0) {
      this.logger.warn(
        'PostEmailTemplateSendUseCase',
        `TEMPLATE LEFTOVERS: ${leftovers.join(', ')}`,
      );
      throw new BadRequestException(`placeholders no soportados: ${leftovers.join(', ')}`);
    }

    try {
      const compiled = Handlebars.compile(pre, { strict: true });
      return compiled(variables);
    } catch (err: any) {
      // Mejora del mensaje de error para casos comunes
      const msg = err?.message || String(err);
      this.logger.warn(
        'PostEmailTemplateSendUseCase',
        `HANDLEBARS COMPILE ERROR: ${msg}`,
      );
      throw new BadRequestException(`Error compiling template: ${msg}`);
    }
  }

  /**
   * Generates HTML email using passcodes template
   * Reemplaza el placeholder de contenido y renderiza todas las variables del template
   */
  private generateHtmlEmail(body: string, variables: Record<string, any>): string {
    // 1. Reemplaza el placeholder con el contenido renderizado
    let htmlWithContent = passcodesEmailTemplate.replace('{{CONTENT_PLACEHOLDER}}', body);

    // 2. Renderiza las variables del template de passcodes (<<hotelName>>, <<passwordApp>>, etc.)
    try {
      return this.renderTemplateStandalone(htmlWithContent, variables);
    } catch (err) {
      this.logger.warn(
        'PostEmailTemplateSendUseCase',
        `Error rendering passcodes template: ${String(err)}`,
      );
      // Retorna el HTML sin renderizar si hay error
      return htmlWithContent;
    }
  }

  /**
   * Sends email via AWS SES
   * 
   * ACTUALMENTE: Envía el email ya renderizado con todas las variables reemplazadas
   * El content ya es HTML puro, completamente procesado
   * 
   * FLOW:
   *   1. Template de BD: "<p>Hola <<name>></p>"
   *   2. Renderizado: "<p>Hola Juan</p>"
   *   3. HTML completo: "<html>...<div><p>Hola Juan</p></div>...</html>"
   *   4. Se envía por email
   * 
   * Este método simplemente delega a PostSESSendEmailUseCase
   * No necesita cambios.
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
        'PostEmailTemplateSendUseCase',
        `AWS SES SEND ERROR: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new BadRequestException(`Error sending email: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

