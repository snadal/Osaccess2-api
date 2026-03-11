import { Module } from '@nestjs/common';
import { KeysModule } from 'src/modules/core/keys/keys.module';

import { MonitoringQueuesListKeysController } from './use-cases/monitoring-queues-list-keys/monitoring-queues-list-keys.controller';
import { MonitoringQueuesListKeysUseCase } from './use-cases/monitoring-queues-list-keys/monitoring-queues-list-keys.use-case';

@Module({
  imports: [KeysModule],
  controllers: [MonitoringQueuesListKeysController],
  providers: [MonitoringQueuesListKeysUseCase],
  exports: [MonitoringQueuesListKeysUseCase],
})
export class MonitoringQueuesModule {}
