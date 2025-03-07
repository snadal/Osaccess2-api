import { Module } from '@nestjs/common';
import { PostOmnilockPasswordController } from './post-omnilock-password/post-omnilock-password.controller';
import { PostOmnilockPasswordUseCase } from './post-omnilock-password/post-omnilock-password.use-case';
import { LogModule } from 'src/modules/core/log/log.module';

@Module({
  imports: [LogModule],
  controllers: [PostOmnilockPasswordController],
  providers: [PostOmnilockPasswordUseCase],
  exports: [PostOmnilockPasswordUseCase],
})
export class OmnilockPasswordModule {}
