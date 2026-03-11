import { Module } from '@nestjs/common';
import { HttpLogsModule as CoreHttpLogsModule } from 'src/modules/core/http-logs/http-logs.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { GetDebugToolsHttpLogsDailyStatsController } from './http-logs/use-cases/debug-tools-get-http-logs-daily-stats/debug-tools-get-http-logs-daily-stats.controller';
import { GetDebugToolsHttpLogsDailyStatsUseCase } from './http-logs/use-cases/debug-tools-get-http-logs-daily-stats/debug-tools-get-http-logs-daily-stats.use-case';
import { DebugToolsListHttpLogsController } from './http-logs/use-cases/debug-tools-list-http-logs/debug-tools-list-http-logs.controller';
import { DebugToolsListHttpLogsUseCase } from './http-logs/use-cases/debug-tools-list-http-logs/debug-tools-list-http-logs.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, CoreHttpLogsModule],
  controllers: [
    DebugToolsListHttpLogsController,
    GetDebugToolsHttpLogsDailyStatsController,
  ],
  providers: [
    DebugToolsListHttpLogsUseCase,
    GetDebugToolsHttpLogsDailyStatsUseCase,
  ],
  exports: [
    DebugToolsListHttpLogsUseCase,
    GetDebugToolsHttpLogsDailyStatsUseCase,
  ],
})
export class DebugToolsModule {}
