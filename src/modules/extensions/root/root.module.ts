import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { TenantModule } from 'src/modules/core/tenant/tenant.module';
import { PostRootTenantInitializeController } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.controller';
import { PostRootTenantInitializeUseCase } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.use-case';

@Module({
  imports: [LogModule, TenantModule],
  controllers: [PostRootTenantInitializeController],
  providers: [PostRootTenantInitializeUseCase],
  exports: [PostRootTenantInitializeUseCase],
})
export class RootModule {}
