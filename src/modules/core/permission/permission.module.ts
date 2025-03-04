import { Module } from '@nestjs/common';
import { GetPermissionController } from './queries/get-permission/get-permission.controller';
import { GetPermissionUseCase } from './queries/get-permission/get-permission.use-case';
import { UserModule } from '../user/user.module';
import { TenantModule } from '../tenant/tenant.module';
import { PostPermissionController } from './commands/post-permission/post-permission.controller';
import { PostPermissionUseCase } from './commands/post-permission/post-permission.use-case';
import { BlockModule } from '../block/block.module';
import { SpaceModule } from '../space/space.module';
import { SubSpaceModule } from '../sub-space/sub-space.module';

@Module({
  imports: [TenantModule, UserModule, BlockModule, SpaceModule, SubSpaceModule],
  controllers: [PostPermissionController, GetPermissionController],
  providers: [PostPermissionUseCase, GetPermissionUseCase],
  exports: [PostPermissionUseCase, GetPermissionUseCase],
})
export class PermissionModule {}
