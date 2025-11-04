import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';

import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { DeleteOmnilockKeyController } from './commands/delete-omnilock-key/delete-omnilock-key.controller';
import { DeleteOmnilockKeyUseCase } from './commands/delete-omnilock-key/delete-omnilock-key.use-case';
import { PutOmnilockKeySendController } from './commands/put-omnilock-key-send/put-omnilock-key-send.controller';
import { PutOmnilockKeySendUseCase } from './commands/put-omnilock-key-send/put-omnilock-key-send.use-case';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [PutOmnilockKeySendController, DeleteOmnilockKeyController],
  providers: [PutOmnilockKeySendUseCase, DeleteOmnilockKeyUseCase],
  exports: [PutOmnilockKeySendUseCase, DeleteOmnilockKeyUseCase],
})
export class OmnilockKeyModule {}
