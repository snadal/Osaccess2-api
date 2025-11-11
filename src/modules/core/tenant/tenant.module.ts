import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { SpacesModule } from 'src/modules/core/spaces/spaces.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZonesModule } from 'src/modules/core/zones/zones.module';
import { IntegrationsModule } from 'src/modules/integrations/integrations.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateTenantController } from './use-cases/create-tenant/create-tenant.controller';
import { CreateTenantUseCase } from './use-cases/create-tenant/create-tenant.use-case';
import { GetTenantController } from './use-cases/get-tenant/get-tenant.controller';
import { GetTenantUseCase } from './use-cases/get-tenant/get-tenant.use-case';
import { LaunchTenantSeedController } from './use-cases/launch-tenant-seed/launch-tenant-seed.controller';
import { LaunchTenantSeedUseCase } from './use-cases/launch-tenant-seed/launch-tenant-seed.use-case';
import { UpdateTenantController } from './use-cases/update-tenant/update-tenant.controller';
import { UpdateTenantUseCase } from './use-cases/update-tenant/update-tenant.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    UsersModule,
    SpacesModule,
    ZonesModule,
    FloorModule,
    SubSpaceModule,
    LockSlotModule,
    IntegrationsModule,
  ],
  controllers: [
    CreateTenantController,
    GetTenantController,
    LaunchTenantSeedController,
    UpdateTenantController,
  ],
  providers: [
    CreateTenantUseCase,
    GetTenantUseCase,
    LaunchTenantSeedUseCase,
    UpdateTenantUseCase,
  ],
  exports: [
    CreateTenantUseCase,
    GetTenantUseCase,
    LaunchTenantSeedUseCase,
    UpdateTenantUseCase,
    SubSpaceModule,
    LockSlotModule,
    IntegrationsModule,
  ],
})
export class TenantModule {}
