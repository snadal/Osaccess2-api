import { Module } from '@nestjs/common';
import { IncidenceReportsModule } from 'src/modules/core/support/incidence-reports/incidence-reports.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateEdgeIncidenceReportController } from './use-cases/create-edge-incidence-report/create-edge-incidence-report.controller';
import { GetEdgeApiKeyController } from './use-cases/get-edge-api-key/get-edge-api-key.controller';
import { GetEdgeApiKeyUseCase } from './use-cases/get-edge-api-key/get-edge-api-key.use-case';

@Module({
  imports: [IncidenceReportsModule, RepositoryModule, ConsoleLoggerModule],
  controllers: [CreateEdgeIncidenceReportController, GetEdgeApiKeyController],
  providers: [GetEdgeApiKeyUseCase],
})
export class EdgeExtensionModule {}
