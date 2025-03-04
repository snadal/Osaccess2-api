import { Module } from '@nestjs/common';
import { GetSubSpaceController } from './queries/get-sub-space/get-sub-space.controller';
import { GetSubSpaceUseCase } from './queries/get-sub-space/get-sub-space.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { PostSubSpaceController } from './commands/post-sub-space/post-sub-space.controller';
import { PostSubSpaceUseCase } from './commands/post-sub-space/post-sub-space.use-case';
import { SpaceModule } from '../space/space.module';

@Module({
  imports: [TenantModule, SpaceModule],
  controllers: [PostSubSpaceController, GetSubSpaceController],
  providers: [PostSubSpaceUseCase, GetSubSpaceUseCase],
  exports: [PostSubSpaceUseCase, GetSubSpaceUseCase],
})
export class SubSpaceModule {}
