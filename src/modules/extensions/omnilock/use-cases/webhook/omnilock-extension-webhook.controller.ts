import { Body, Controller, HttpCode, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { OmnilockWebhookDto } from './omnilock-extension-webhook.dto';
import { OmnilockExtensionWebhookUseCase } from './omnilock-extension-webhook.use-case';

@SwaggerDecorator('Extensions - Omnilock')
@Controller()
export class OmnilockExtensionWebhookController {
  constructor(
    private readonly omnilockExtensionWebhookUseCase: OmnilockExtensionWebhookUseCase,
  ) {}

  @Public()
  @HttpCode(200)
  @Post('extensions/omnilock/webhook')
  @Version('1')
  @ApiOperation({
    summary: 'Webhook endpoint for Omnilock notifications',
    description:
      'Public endpoint to receive webhook notifications from Omnilock and process lock slot records',
  })
  async handleWebhook(
    @Body() omnilockWebhookDto: OmnilockWebhookDto,
  ): Promise<void> {
    await this.omnilockExtensionWebhookUseCase.execute(omnilockWebhookDto);
  }
}
