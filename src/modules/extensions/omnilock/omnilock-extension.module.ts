import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { OmnilockExtensionWebhookController } from './use-cases/webhook/omnilock-extension-webhook.controller';
import { OmnilockExtensionWebhookUseCase } from './use-cases/webhook/omnilock-extension-webhook.use-case';

@Module({
  imports: [CoreModule, ConsoleLoggerModule],
  controllers: [OmnilockExtensionWebhookController],
  providers: [OmnilockExtensionWebhookUseCase],
  exports: [OmnilockExtensionWebhookUseCase],
})
export class OmnilockExtensionModule {}
