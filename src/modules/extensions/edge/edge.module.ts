import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { IncidenceReportsModule } from 'src/modules/core/support/incidence-reports/incidence-reports.module';
import { HotelCheckInModule } from 'src/modules/extensions/hotel/use-cases/hotel-check-in.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateEdgeIncidenceReportController } from './use-cases/create-edge-incidence-report/create-edge-incidence-report.controller';
import { EdgeOfflineReconciliationController } from './use-cases/edge-offline-reconciliation/edge-offline-reconciliation.controller';
import { EdgeOfflineReconciliationUseCase } from './use-cases/edge-offline-reconciliation/edge-offline-reconciliation.use-case';
import { EdgeOfflineSyncController } from './use-cases/edge-offline-sync/edge-offline-sync.controller';
import { EdgeOfflineSyncUseCase } from './use-cases/edge-offline-sync/edge-offline-sync.use-case';
import { GetEdgeApiKeyController } from './use-cases/get-edge-api-key/get-edge-api-key.controller';
import { GetEdgeApiKeyUseCase } from './use-cases/get-edge-api-key/get-edge-api-key.use-case';
import { GetEdgeEncodeUsersController } from './use-cases/get-edge-encode-users/get-edge-encode-users.controller';
import { GetEdgeEncodeUsersUseCase } from './use-cases/get-edge-encode-users/get-edge-encode-users.use-case';

@Module({
  imports: [
    IncidenceReportsModule,
    RepositoryModule,
    ConsoleLoggerModule,
    SettingsModule,
    AccessKeysModule,
    HotelCheckInModule,
  ],
  controllers: [
    CreateEdgeIncidenceReportController,
    GetEdgeApiKeyController,
    GetEdgeEncodeUsersController,
    EdgeOfflineSyncController,
    EdgeOfflineReconciliationController,
  ],
  providers: [
    GetEdgeApiKeyUseCase,
    GetEdgeEncodeUsersUseCase,
    EdgeOfflineSyncUseCase,
    EdgeOfflineReconciliationUseCase,
  ],
})
export class EdgeExtensionModule {}
