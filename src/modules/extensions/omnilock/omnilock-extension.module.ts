import { Module } from '@nestjs/common';
import { LockSlotRecordsModule } from 'src/modules/core/audit/lock-slot-records/lock-slot-records.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { OmnilockExtensionWebhookController } from './use-cases/webhook/omnilock-extension-webhook.controller';
import { OmnilockExtensionWebhookUseCase } from './use-cases/webhook/omnilock-extension-webhook.use-case';

@Module({
  imports: [LockSlotRecordsModule, ConsoleLoggerModule],
  controllers: [OmnilockExtensionWebhookController],
  providers: [OmnilockExtensionWebhookUseCase],
  exports: [OmnilockExtensionWebhookUseCase],
})
export class OmnilockExtensionModule {}
