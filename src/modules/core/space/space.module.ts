import { Module } from '@nestjs/common';
import { PostSpaceController } from './commands/post-space/post-space.controller';
import { GetSpaceController } from './queries/get-space/get-space.controller';
import { PostSpaceUseCase } from './commands/post-space/post-space.use-case';
import { GetSpaceUseCase } from './queries/get-space/get-space.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { BlockModule } from '../block/block.module';

@Module({
  imports: [TenantModule, BlockModule],
  controllers: [PostSpaceController, GetSpaceController],
  providers: [PostSpaceUseCase, GetSpaceUseCase],
  exports: [PostSpaceUseCase, GetSpaceUseCase],
})
export class SpaceModule {}
