import { Global, Module } from '@nestjs/common';

import { MetricsApiKeyGuard } from './metrics-api-key.guard';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsService, MetricsApiKeyGuard],
  exports: [MetricsService],
})
export class MetricsModule {}
