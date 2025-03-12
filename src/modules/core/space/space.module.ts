import { forwardRef, Module } from '@nestjs/common';
import { PostSpaceController } from './commands/post-space/post-space.controller';
import { GetSpaceController } from './queries/get-space/get-space.controller';
import { PostSpaceUseCase } from './commands/post-space/post-space.use-case';
import { GetSpaceUseCase } from './queries/get-space/get-space.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { BlockModule } from '../block/block.module';
import { GetSpaceListController } from './queries/get-space-list/get-space-list.controller';
import { GetSpaceListUseCase } from './queries/get-space-list/get-space-list.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';

@Module({
  imports: [
    TenantModule,
    BlockModule,
    forwardRef(() => SubSpaceModule),
    forwardRef(() => LockSlotModule),
  ],
  controllers: [
    PostSpaceController,
    GetSpaceController,
    GetSpaceListController,
  ],
  providers: [PostSpaceUseCase, GetSpaceUseCase, GetSpaceListUseCase],
  exports: [PostSpaceUseCase, GetSpaceUseCase, GetSpaceListUseCase],
})
export class SpaceModule {}
