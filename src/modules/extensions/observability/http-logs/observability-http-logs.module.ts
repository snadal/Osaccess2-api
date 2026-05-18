import { Module } from '@nestjs/common';
import { HttpLogsModule as CoreHttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { ObservabilityGetHttpLogsDailyStatsController } from './use-cases/observability-get-http-logs-daily-stats/observability-get-http-logs-daily-stats.controller';
import { ObservabilityGetHttpLogsDailyStatsUseCase } from './use-cases/observability-get-http-logs-daily-stats/observability-get-http-logs-daily-stats.use-case';

@Module({
  imports: [ConsoleLoggerModule, CoreHttpLogsModule],
  controllers: [ObservabilityGetHttpLogsDailyStatsController],
  providers: [ObservabilityGetHttpLogsDailyStatsUseCase],
  exports: [ObservabilityGetHttpLogsDailyStatsUseCase],
})
export class ObservabilityHttpLogsModule {}
