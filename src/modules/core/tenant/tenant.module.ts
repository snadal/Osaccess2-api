// tenant.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HttpModule } from '@nestjs/axios';
import { TenantInterceptor } from './interceptor/tenant.interceptor';
import { TenantService } from './repository/tenant.service';
import { TenantRepositoryService } from './repository/tenant-repository.service';
import { GetTenantInfrastructureController } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.controller';
import { GetTenantInfrastructureUseCase } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.use-case';
import { PostTenantController } from './commands/post-tenant/post-tenant.controller';
import { PostTenantUseCase } from './commands/post-tenant/post-tenant.use-case';
import { GetTenantUseCase } from './queries/get-tenant/get-tenant.use-case';
import { GetTenantController } from './queries/get-tenant/get-tenant.controller';

@Module({
  imports: [HttpModule],
  controllers: [
    PostTenantController,
    GetTenantController,
    GetTenantInfrastructureController,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
    TenantService,
    TenantRepositoryService,
    PostTenantUseCase,
    GetTenantUseCase,
    GetTenantInfrastructureUseCase,
  ],
  exports: [
    TenantService,
    TenantRepositoryService,
    PostTenantUseCase,
    GetTenantUseCase,
    GetTenantInfrastructureUseCase,
  ],
})
export class TenantModule {}
