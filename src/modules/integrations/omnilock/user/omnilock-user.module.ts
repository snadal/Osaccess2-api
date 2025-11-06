import { Module } from '@nestjs/common';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { PostOmnilockUserRegisterController } from './commands/post-omnilock-user-register/post-omnilock-user-register.controller';
import { PostOmnilockUserRegisterUseCase } from './commands/post-omnilock-user-register/post-omnilock-user-register.use-case';

@Module({
  imports: [OmnilockManagerModule, ConsoleLoggerModule],
  controllers: [PostOmnilockUserRegisterController],
  providers: [PostOmnilockUserRegisterUseCase],
  exports: [PostOmnilockUserRegisterUseCase],
})
export class OmnilockUserModule {}
