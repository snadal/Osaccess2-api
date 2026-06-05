import { Module } from '@nestjs/common';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';
import { CardReadersModule } from 'src/modules/core/facilities/devices/card-readers/card-readers.module';
import { BuildingsModule } from 'src/modules/core/facilities/infrastructure/buildings/buildings.module';
import { FloorsModule } from 'src/modules/core/facilities/infrastructure/floors/floors.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { SpacesModule } from 'src/modules/core/facilities/infrastructure/spaces/spaces.module';
import { SubSpacesModule } from 'src/modules/core/facilities/infrastructure/sub-spaces/sub-spaces.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { EmailTemplatesModule } from 'src/modules/core/notifications/email-templates/email-templates.module';
import { IntegrationsModule } from 'src/modules/integrations/integrations.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { RolesModule } from '../../iam/roles/roles.module';
import { SettingsModule } from '../settings/settings.module';
// import { CreateTenantController } from './use-cases/create-tenant/create-tenant.controller';
import { CreateTenantUseCase } from './use-cases/create-tenant/create-tenant.use-case';
// import { GetTenantController } from './use-cases/get-tenant/get-tenant.controller';
import { GetTenantUseCase } from './use-cases/get-tenant/get-tenant.use-case';
// import { LaunchTenantSeedController } from './use-cases/launch-tenant-seed/launch-tenant-seed.controller';
import { LaunchTenantSeedUseCase } from './use-cases/launch-tenant-seed/launch-tenant-seed.use-case';
// import { RenewTenantOmnilockHotelDataController } from './use-cases/renew-tenant-omnilock-hotel-data/renew-tenant-omnilock-hotel-data.controller';
import { RenewTenantOmnilockHotelDataUseCase } from './use-cases/renew-tenant-omnilock-hotel-data/renew-tenant-omnilock-hotel-data.use-case';
// import { UpdateTenantController } from './use-cases/update-tenant/update-tenant.controller';
import { UpdateTenantUseCase } from './use-cases/update-tenant/update-tenant.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    UsersModule,
    RolesModule,
    AccessProfilesModule,
    SpacesModule,
    BuildingsModule,
    FloorsModule,
    SubSpacesModule,
    LockSlotsModule,
    CardReadersModule,
    IntegrationsModule,
    SettingsModule,
    EmailTemplatesModule,
  ],
  // controllers: [
  //   CreateTenantController,
  //   GetTenantController,
  //   LaunchTenantSeedController,
  //   UpdateTenantController,
  //   RenewTenantOmnilockHotelDataController,
  // ],
  controllers: [],
  providers: [
    CreateTenantUseCase,
    GetTenantUseCase,
    LaunchTenantSeedUseCase,
    UpdateTenantUseCase,
    RenewTenantOmnilockHotelDataUseCase,
  ],
  exports: [
    CreateTenantUseCase,
    GetTenantUseCase,
    LaunchTenantSeedUseCase,
    UpdateTenantUseCase,
    RenewTenantOmnilockHotelDataUseCase,
    SubSpacesModule,
    LockSlotsModule,
    IntegrationsModule,
  ],
})
export class TenantModule {}
