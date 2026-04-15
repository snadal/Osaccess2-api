import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { SelectEmailTemplateAndSendDto } from './select-email-template-and-send.dto';
import { SelectEmailTemplateAndSendUseCase } from './select-email-template-and-send.use-case';

/**
 * Controller para el middleware de selección y envío de email
 *
 * Este endpoint permite enviar emails especificando los criterios de selección
 * (language, extension, action, version) en lugar del ID de la plantilla.
 * El middleware selecciona automáticamente la plantilla correcta y envía el email.
 *
 * Tipos de envío soportados:
 * - Passcodes (PIN codes): extension=STAFF/HOTEL, action=SEND_PIN_CODES
 * - EaccessKeys (Mobile AccessKeys): extension=HOTEL, action=SEND_MOBILE_ACCESS_KEYS
 * - Hotel (por audiencia): extension=HOTEL/STAFF según contexto
 */
@SwaggerDecorator('Core - Email Templates - Select and Send')
@Controller()
export class SelectEmailTemplateAndSendController {
  constructor(
    private readonly selectEmailTemplateAndSendUseCase: SelectEmailTemplateAndSendUseCase,
  ) {}

  @Post('email-templates/select')
  @Version('1')
  @ApiOperation({
    summary: 'Select email template',
    description:
      'Selects an email template automatically based on language, extension, action, and optional version. This acts as a middleware that determines which template to use. Returns the selected template and validated params.',
  })
  async selectEmailTemplate(
    @Body() selectEmailTemplateAndSendDto: SelectEmailTemplateAndSendDto,
  ): Promise<{ template: any; validatedParams: Record<string, any> }> {
    return this.selectEmailTemplateAndSendUseCase.execute(
      selectEmailTemplateAndSendDto,
    );
  }
}
