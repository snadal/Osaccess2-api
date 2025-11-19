import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { OmnilockWebhookDto } from './omnilock-extension-webhook.dto';
import { OmnilockExtensionWebhookUseCase } from './omnilock-extension-webhook.use-case';

@SwaggerDecorator('Extensions - Omnilock')
@Controller()
export class OmnilockExtensionWebhookController {
  constructor(
    private readonly omnilockExtensionWebhookUseCase: OmnilockExtensionWebhookUseCase,
  ) {}

  @Public()
  @Post('extensions/omnilock/webhook')
  @Version('1')
  @ApiOperation({
    summary: 'Webhook endpoint for Omnilock notifications',
    description:
      'Public endpoint to receive webhook notifications from Omnilock and process lock slot records',
  })
  async handleWebhook(
    @Body() omnilockWebhookDto: OmnilockWebhookDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord[]>> {
    return await this.omnilockExtensionWebhookUseCase.execute(
      omnilockWebhookDto,
    );
  }
}
