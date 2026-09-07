import { Module } from '@nestjs/common';
import { HttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';
import { SESModule } from 'src/modules/integrations/aws/ses/ses.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateIncidenceReportUseCase } from './use-cases/create-incidence-report/create-incidence-report.use-case';
import { DeleteIncidenceReportUseCase } from './use-cases/delete-incidence-report/delete-incidence-report.use-case';
import { GetIncidenceReportUseCase } from './use-cases/get-incidence-report/get-incidence-report.use-case';
import { ListIncidenceReportsUseCase } from './use-cases/list-incidence-reports/list-incidence-reports.use-case';
import { UpdateIncidenceReportUseCase } from './use-cases/update-incidence-report/update-incidence-report.use-case';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, HttpLogsModule, SESModule],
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
