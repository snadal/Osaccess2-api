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
import * as Handlebars from 'handlebars';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateSendUseCase {
  constructor(
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}

  async execute(
    postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<any> {
    try {
      const { id, content } = postEmailTemplateSendDto;

      // Buscar el template
      const emailTemplate = await this.getEmailTemplateUseCase.execute({
        id,
      });

      if (!emailTemplate) {
        throw new NotFoundException(`Email template not found.`);
      }

      // Renderizar el template con variables
      const renderedBody = this.renderTemplate(
        emailTemplate.body,
        content || {},
      );

      // Retornar solo el HTML renderizado
      return {
        data: {
          name: emailTemplate.name,
        },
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
   * Función para renderizar el template con Handlebars
   * @param template - El template con sintaxis Handlebars {{variable}}
   * @param variables - Objeto con las variables a reemplazar
   * @returns Template renderizado con las variables
   */
  private renderTemplate(
    template: string,
    variables: Record<string, any>,
  ): string {
    try {
      // Compilar el template con Handlebars
      const compiledTemplate = Handlebars.compile(template);
      
      // Renderizar con las variables
      return compiledTemplate(variables);
    } catch (error) {
      this.logger.warn(
        'HANDLEBARS RENDER ERROR',
        `Error rendering template: ${error.message}`,
      );
      throw new BadRequestException(`Error rendering template: ${error.message}`);
    }
  }
}
