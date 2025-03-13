import { forwardRef, Module, Post } from '@nestjs/common';
import { TenantModule } from '../tenant/tenant.module';
import { MethodModule } from '../method/method.module';
import { LockSlotModule } from '../lock-slot/lock-slot.module';
import { PostKeyController } from './commands/post-key/post-key.controller';
import { PostKeyUseCase } from './commands/post-key/post-key.use-case';
import { OmnilockModule } from 'src/modules/services/omnilock/omnilock.module';
import { AWSModule } from 'src/modules/services/aws/aws.module';

@Module({
  imports: [
    TenantModule,
    forwardRef(() => MethodModule),
    LockSlotModule,
    OmnilockModule,
    AWSModule,
  ],
  controllers: [PostKeyController],
  providers: [PostKeyUseCase],
  exports: [PostKeyUseCase],
})
export class KeyModule {}
