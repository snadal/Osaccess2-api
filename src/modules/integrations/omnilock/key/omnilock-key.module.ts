import { Module } from '@nestjs/common';

import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { DeleteOmnilockKeyController } from './commands/delete-omnilock-key/delete-omnilock-key.controller';
import { DeleteOmnilockKeyUseCase } from './commands/delete-omnilock-key/delete-omnilock-key.use-case';
import { PutOmnilockKeySendController } from './commands/put-omnilock-key-send/put-omnilock-key-send.controller';
import { PutOmnilockKeySendUseCase } from './commands/put-omnilock-key-send/put-omnilock-key-send.use-case';

@Module({
  imports: [OmnilockManagerModule],
  controllers: [PutOmnilockKeySendController, DeleteOmnilockKeyController],
  providers: [PutOmnilockKeySendUseCase, DeleteOmnilockKeyUseCase],
  exports: [PutOmnilockKeySendUseCase, DeleteOmnilockKeyUseCase],
})
export class OmnilockKeyModule {}
