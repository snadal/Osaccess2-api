// tenant.module.ts
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HttpModule } from '@nestjs/axios';
import { TenantInterceptor } from './interceptor/tenant.interceptor';
import { TenantService } from './interceptor/tenant.service';
import { TenantRepositoryService } from './interceptor/tenant-repository.service';

@Module({
  imports: [HttpModule],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantInterceptor,
    },
    TenantService,
    TenantRepositoryService,
  ],
  exports: [TenantService, TenantRepositoryService],
})
export class TenantModule {}
