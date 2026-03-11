import { Module } from '@nestjs/common';

import { MonitoringQueuesModule } from './queues/monitoring-queues.module';

@Module({
  imports: [MonitoringQueuesModule],
  exports: [MonitoringQueuesModule],
})
export class MonitoringModule {}
