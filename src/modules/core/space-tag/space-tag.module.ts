import { Module } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { GetSpaceListController } from '../space/queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from '../space/queries/get-space-list/get-space-list.use-case';

@Module({
  imports: [TenantModule],
  controllers: [GetSpaceListController],
  providers: [GetSpaceListUseCase],
  exports: [GetSpaceListUseCase],
})
export class SpaceTagModule {}
