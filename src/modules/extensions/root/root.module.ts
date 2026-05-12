import { Module } from '@nestjs/common';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { RootInitializeTenantController } from 'src/modules/extensions/root/use-cases/root-initialize-tenant/root-initialize-tenant.controller';
import { RootInitializeTenantUseCase } from 'src/modules/extensions/root/use-cases/root-initialize-tenant/root-initialize-tenant.use-case';

@Module({
  imports: [TenantModule],
  controllers: [RootInitializeTenantController],
  providers: [RootInitializeTenantUseCase],
  exports: [RootInitializeTenantUseCase],
})
export class RootExtensionModule {}
