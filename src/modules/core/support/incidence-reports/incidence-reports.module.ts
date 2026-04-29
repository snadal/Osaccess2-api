import { Module } from '@nestjs/common';
import { HttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { CreateIncidenceReportController } from './use-cases/create-incidence-report/create-incidence-report.controller';
import { CreateIncidenceReportUseCase } from './use-cases/create-incidence-report/create-incidence-report.use-case';
// import { DeleteIncidenceReportController } from './use-cases/delete-incidence-report/delete-incidence-report.controller';
import { DeleteIncidenceReportUseCase } from './use-cases/delete-incidence-report/delete-incidence-report.use-case';
// import { GetIncidenceReportController } from './use-cases/get-incidence-report/get-incidence-report.controller';
import { GetIncidenceReportUseCase } from './use-cases/get-incidence-report/get-incidence-report.use-case';
// import { ListIncidenceReportsController } from './use-cases/list-incidence-reports/list-incidence-reports.controller';
import { ListIncidenceReportsUseCase } from './use-cases/list-incidence-reports/list-incidence-reports.use-case';
// import { UpdateIncidenceReportController } from './use-cases/update-incidence-report/update-incidence-report.controller';
import { UpdateIncidenceReportUseCase } from './use-cases/update-incidence-report/update-incidence-report.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, HttpLogsModule],
  // controllers: [
  //   CreateIncidenceReportController,
  //   GetIncidenceReportController,
  //   ListIncidenceReportsController,
  //   UpdateIncidenceReportController,
  //   DeleteIncidenceReportController,
  // ],
  controllers: [],
  providers: [
    CreateIncidenceReportUseCase,
    GetIncidenceReportUseCase,
    ListIncidenceReportsUseCase,
    UpdateIncidenceReportUseCase,
    DeleteIncidenceReportUseCase,
  ],
  exports: [
    CreateIncidenceReportUseCase,
    GetIncidenceReportUseCase,
    ListIncidenceReportsUseCase,
    UpdateIncidenceReportUseCase,
    DeleteIncidenceReportUseCase,
  ],
})
export class IncidenceReportsModule {}
