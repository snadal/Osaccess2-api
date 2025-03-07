import { Module } from '@nestjs/common';
import { GetMethodController } from './queries/get-method/get-method.controller';
import { GetMethodUseCase } from './queries/get-method/get-method.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { BlockModule } from '../block/block.module';
import { UserModule } from '../user/user.module';
import { PostMethodController } from './commands/post-method/post-method.controller';
import { PostMethodUseCase } from './commands/post-method/post-method.use-case';
import { SubSpaceModule } from '../sub-space/sub-space.module';
import { SpaceModule } from '../space/space.module';
import { KeyModule } from '../key/key.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';

@Module({
  imports: [
    TenantModule,
    UserModule,
    BlockModule,
    SpaceModule,
    SubSpaceModule,
    KeyModule,
    LockSlotModule,
  ],
  controllers: [PostMethodController, GetMethodController],
  providers: [PostMethodUseCase, GetMethodUseCase],
  exports: [PostMethodUseCase, GetMethodUseCase],
})
export class MethodModule {}
