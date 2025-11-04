import { Module } from '@nestjs/common';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { LogModule } from 'src/modules/core/log/log.module';
import { SpaceModule } from 'src/modules/core/space/space.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { PostTenantController } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.controller';
import { PostTenantUseCase } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.use-case';
import { PostTenantSeedController } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.controller';
import { PostTenantSeedUseCase } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.use-case';
import { PutTenantController } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.controller';
import { PutTenantUseCase } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.use-case';
import { TenantExampleController } from 'src/modules/core/tenant/example/tenant-example.controller';
import { TenantExampleUseCase } from 'src/modules/core/tenant/example/tenant-example.use-case';
import { RequestMiddleware } from 'src/modules/core/tenant/middleware/request.middleware';
import { GetTenantController } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.controller';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { UserModule } from 'src/modules/core/user/user.module';
import { ZoneModule } from 'src/modules/core/zone/zone.module';
import { IntegrationModule } from 'src/modules/integrations/integrations.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    LogModule,
    UserModule,
    SpaceModule,
    ZoneModule,
    FloorModule,
    SubSpaceModule,
    LockSlotModule,
    IntegrationModule,
  ],
  controllers: [
    PostTenantController,
    GetTenantController,
    TenantExampleController,
    PostTenantSeedController,
    PutTenantController,
  ],
  providers: [
    PostTenantUseCase,
    GetTenantUseCase,
    RequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
    PutTenantUseCase,
  ],
  exports: [
    PostTenantUseCase,
    GetTenantUseCase,
    RequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
    PutTenantUseCase,
    SubSpaceModule,
    LockSlotModule,
    IntegrationModule,
  ],
})
export class TenantModule {}
