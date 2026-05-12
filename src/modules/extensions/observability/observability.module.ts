import { Module } from '@nestjs/common';

import { ObservabilityQueuesModule } from './queues/observability-queues.module';

@Module({
  imports: [ObservabilityQueuesModule],
  exports: [ObservabilityQueuesModule],
})
export class ObservabilityExtensionModule {}
