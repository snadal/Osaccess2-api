import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { PostOmnilockUserRegisterUseCase } from './commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { PostOmnilockUserRegisterController } from './commands/post-omnilock-user-register/post-omnilock-user-register.controller';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [PostOmnilockUserRegisterController],
  providers: [PostOmnilockUserRegisterUseCase],
  exports: [PostOmnilockUserRegisterUseCase],
})
export class OmnilockUserModule {}
