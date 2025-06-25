import { Module } from '@nestjs/common';
import { TenantThroughRequestMiddleware } from './middleware/tenant-through-request.middleware';
import { GetTenantInfrastructureController } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.controller';
import { GetTenantInfrastructureUseCase } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.use-case';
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

@Module({
  imports: [RepositoryModule, LogModule, UserModule, SpaceModule],
  controllers: [
    PostTenantController,
    GetTenantController,
    GetTenantInfrastructureController,
    TenantExampleController,
    PostTenantSeedController,
  ],
  providers: [
    PostTenantUseCase,
    GetTenantUseCase,
    GetTenantInfrastructureUseCase,
    TenantThroughRequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
  ],
  exports: [
    PostTenantUseCase,
    GetTenantUseCase,
    GetTenantInfrastructureUseCase,
    TenantThroughRequestMiddleware,
    TenantExampleUseCase,
    PostTenantSeedUseCase,
  ],
})
export class TenantModule {}
