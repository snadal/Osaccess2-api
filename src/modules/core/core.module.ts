import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { AccessModule } from './access/access.module';
import { AuditModule } from './audit/audit.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { IamModule } from './iam/iam.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ObservabilityModule } from './observability/observability.module';
import { OrganizationModule } from './organization/organization.module';
import { SupportModule } from './support/support.module';

@Module({
  imports: [
    RepositoryModule,
    IamModule,
    AccessModule,
    FacilitiesModule,
    AuditModule,
    ObservabilityModule,
    NotificationsModule,
    OrganizationModule,
    SupportModule,
  ],
  exports: [
    RepositoryModule,
    IamModule,
    AccessModule,
    FacilitiesModule,
    AuditModule,
    ObservabilityModule,
    NotificationsModule,
    OrganizationModule,
    SupportModule,
  ],
})
export class CoreModule {}
