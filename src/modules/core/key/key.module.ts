import { forwardRef, Module, Post } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { MethodModule } from '../method/method.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { PostKeyController } from './commands/post-key/post-key.controller';
import { PostKeyUseCase } from './commands/post-key/post-method-task.use-case';

@Module({
  imports: [TenantModule, forwardRef(() => MethodModule), LockSlotModule],
  controllers: [PostKeyController],
  providers: [PostKeyUseCase],
  exports: [PostKeyUseCase],
})
export class KeyModule {}
