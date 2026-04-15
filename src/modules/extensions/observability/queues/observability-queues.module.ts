import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';

import { MonitoringQueuesListAccessKeysController } from './use-cases/monitoring-queues-list-access-keys/monitoring-queues-list-access-keys.controller';
import { MonitoringQueuesListAccessKeysUseCase } from './use-cases/monitoring-queues-list-access-keys/monitoring-queues-list-access-keys.use-case';

@Module({
  imports: [AccessKeysModule],
  controllers: [MonitoringQueuesListAccessKeysController],
  providers: [MonitoringQueuesListAccessKeysUseCase],
  exports: [MonitoringQueuesListAccessKeysUseCase],
})
export class ObservabilityQueuesModule {}
