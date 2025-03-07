// tenant.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HttpModule } from '@nestjs/axios';
import { TenantInterceptor } from './interceptor/tenant.interceptor';
import { TenantService } from './interceptor/tenant.service';
import { TenantRepositoryService } from './interceptor/tenant-repository.service';
import { GetTenantInfrastructureController } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.controller';
import { GetTenantInfrastructureUseCase } from './queries/get-tenant-infrastructure/get-tenant-infrastructure.use-case';

@Module({
  imports: [HttpModule],
  controllers: [GetTenantInfrastructureController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
    TenantService,
    TenantRepositoryService,
    GetTenantInfrastructureUseCase,
  ],
  exports: [
    TenantService,
    TenantRepositoryService,
    GetTenantInfrastructureUseCase,
  ],
})
export class TenantModule {}
