import { Module, forwardRef } from '@nestjs/common';
import { TenantThroughRequestMiddleware } from './middleware/tenant-through-request.middleware';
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
import { RepositoryModule } from '../repository/repository.module';
import { ZoneModule } from '../zone/zone.module';
import { FloorModule } from '../floor/floor.module';
import { OmnilockModule } from 'src/modules/services/omnilock/omnilock.module';
import { PutTenantController } from './commands/put-tenant/put-tenant.controller';
import { PutTenantUseCase } from './commands/put-tenant/put-tenant.use-case';

@Module({
  imports: [
    RepositoryModule,
    LogModule,
    UserModule,
    SpaceModule,
    ZoneModule,
    FloorModule,
    forwardRef(() => OmnilockModule),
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
    TenantThroughRequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
    PutTenantUseCase,
  ],
  exports: [
    PostTenantUseCase,
    GetTenantUseCase,
    TenantThroughRequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
    PutTenantUseCase,
  ],
})
export class TenantModule {}
