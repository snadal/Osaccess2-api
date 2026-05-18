import { Module } from '@nestjs/common';

import { ObservabilityHttpLogsModule } from './http-logs/observability-http-logs.module';
import { ObservabilityQueuesModule } from './queues/observability-queues.module';

@Module({
  imports: [ObservabilityQueuesModule, ObservabilityHttpLogsModule],
  exports: [ObservabilityQueuesModule, ObservabilityHttpLogsModule],
})
export class ObservabilityExtensionModule {}
