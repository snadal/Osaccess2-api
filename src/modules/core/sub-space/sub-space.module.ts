import { Module } from '@nestjs/common';
import { GetSubSpaceController } from './queries/get-sub-space/get-sub-space.controller';
import { GetSubSpaceUseCase } from './queries/get-sub-space/get-sub-space.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { PostSubSpaceController } from './commands/post-sub-space/post-sub-space.controller';
import { PostSubSpaceUseCase } from './commands/post-sub-space/post-sub-space.use-case';
import { SpaceModule } from '../space/space.module';
import { GetSubSpaceListController } from './queries/get-sub-space-list/get-sub-space-list.controller';
import { GetSubSpaceListUseCase } from './queries/get-sub-space-list/get-sub-space-list.use-case';

@Module({
  imports: [TenantModule, SpaceModule],
  controllers: [
    PostSubSpaceController,
    GetSubSpaceController,
    GetSubSpaceListController,
  ],
  providers: [PostSubSpaceUseCase, GetSubSpaceUseCase, GetSubSpaceListUseCase],
  exports: [PostSubSpaceUseCase, GetSubSpaceUseCase, GetSubSpaceListUseCase],
})
export class SubSpaceModule {}
