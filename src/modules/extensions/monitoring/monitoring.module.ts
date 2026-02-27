import { Module } from '@nestjs/common';
import { HttpLogsModule } from 'src/modules/core/http-logs/http-logs.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { GetMonitoringHttpLogDailyStatsController } from './use-cases/get-monitoring-http-log-daily-stats/get-monitoring-http-log-daily-stats.controller';
import { GetMonitoringHttpLogDailyStatsUseCase } from './use-cases/get-monitoring-http-log-daily-stats/get-monitoring-http-log-daily-stats.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, HttpLogsModule],
  controllers: [GetMonitoringHttpLogDailyStatsController],
  providers: [GetMonitoringHttpLogDailyStatsUseCase],
  exports: [GetMonitoringHttpLogDailyStatsUseCase],
})
export class MonitoringModule {}
