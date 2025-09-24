import { Module } from '@nestjs/common';
import { RequestMiddleware } from './middleware/request.middleware';
import { PostTenantController } from './commands/post-tenant/post-tenant.controller';
import { PostTenantUseCase } from './commands/post-tenant/post-tenant.use-case';
import { GetTenantUseCase } from './queries/get-tenant/get-tenant.use-case';
import { GetTenantController } from './queries/get-tenant/get-tenant.controller';
import { TenantExampleController } from './example/tenant-example.controller';
import { TenantExampleUseCase } from './example/tenant-example.use-case';
import { LogModule } from '../log/log.module';
import { PostTenantSeedController } from './commands/post-tenant-seed/post-tenant-seed.controller';
import { PostTenantSeedUseCase } from './commands/post-tenant-seed/post-tenant-seed.use-case';
import { UserModule } from '../user/user.module';
import { SpaceModule } from '../space/space.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ZoneModule } from '../zone/zone.module';
import { FloorModule } from '../floor/floor.module';
import { PutTenantController } from './commands/put-tenant/put-tenant.controller';
import { PutTenantUseCase } from './commands/put-tenant/put-tenant.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { IntegrationModule } from 'src/modules/integration/integration.module';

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
