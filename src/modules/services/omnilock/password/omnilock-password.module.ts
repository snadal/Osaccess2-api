import { Module } from '@nestjs/common';
import { PostOmnilockPasswordController } from './commands/post-omnilock-password/post-omnilock-password.controller';
import { PostOmnilockPasswordUseCase } from './commands/post-omnilock-password/post-omnilock-password.use-case';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { GetOmnilockPasswordController } from './queries/get-omnilock-password/get-omnilock-password.controller';
import { GetOmnilockPasswordUseCase } from './queries/get-omnilock-password/get-omnilock-password.use-case';
import { PutOmnilockPasswordController } from './commands/put-omnilock-password copy/put-omnilock-password.controller';
import { PutOmnilockPasswordUseCase } from './commands/put-omnilock-password copy/put-omnilock-password.use-case';
import { DeleteOmnilockPasswordController } from './commands/delete-omnilock-password/delete-omnilock-password.controller';
import { DeleteOmnilockPasswordUseCase } from './commands/delete-omnilock-password/delete-omnilock-password.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [
    PostOmnilockPasswordController,
    GetOmnilockPasswordController,
    PutOmnilockPasswordController,
    DeleteOmnilockPasswordController,
  ],
  providers: [
    PostOmnilockPasswordUseCase,
    GetOmnilockPasswordUseCase,
    PutOmnilockPasswordUseCase,
    DeleteOmnilockPasswordUseCase,
  ],
  exports: [
    PostOmnilockPasswordUseCase,
    GetOmnilockPasswordUseCase,
    PutOmnilockPasswordUseCase,
    DeleteOmnilockPasswordUseCase,
  ],
})
export class OmnilockPasswordModule {}
