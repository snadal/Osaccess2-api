import { Global, Module } from '@nestjs/common';

import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { MetricsApiKeyGuard } from './metrics-api-key.guard';

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsService, MetricsApiKeyGuard],
  exports: [MetricsService],
})
export class MetricsModule {}
