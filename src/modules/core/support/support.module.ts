import { Module } from '@nestjs/common';

import { IncidenceReportsModule } from './incidence-reports/incidence-reports.module';

@Module({
  imports: [IncidenceReportsModule],
  exports: [IncidenceReportsModule],
})
export class SupportModule {}
