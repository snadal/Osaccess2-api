import { Module } from '@nestjs/common';
import { TenantModule } from 'src/modules/core/tenant/tenant.module';
import { PostRootTenantInitializeController } from './commands/post-root-tenant-initialize/post-root-tenant-initialize.controller';
import { PostRootTenantInitializeUseCase } from './commands/post-root-tenant-initialize/post-root-tenant-initialize.use-case';
import { LogModule } from 'src/modules/core/log/log.module';

@Module({
  imports: [LogModule, TenantModule],
  controllers: [PostRootTenantInitializeController],
  providers: [PostRootTenantInitializeUseCase],
  exports: [PostRootTenantInitializeUseCase],
})
export class RootModule {}
