import { Module } from '@nestjs/common';

import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';
import { DeleteOmnilockKeyController } from './commands/delete-omnilock-key/delete-omnilock-key.controller';
import { DeleteOmnilockKeyUseCase } from './commands/delete-omnilock-key/delete-omnilock-key.use-case';
import { PutOmnilockKeySendController } from './commands/put-omnilock-key-send/put-omnilock-key-send.controller';
import { PutOmnilockKeySendUseCase } from './commands/put-omnilock-key-send/put-omnilock-key-send.use-case';
import { GetOmnilockKeyListController } from './queries/get-omnilock-key-list/get-omnilock-key-list.controller';
import { GetOmnilockKeyListUseCase } from './queries/get-omnilock-key-list/get-omnilock-key-list.use-case';

@Module({
  imports: [OmnilockManagerModule],
  controllers: [
    PutOmnilockKeySendController,
    DeleteOmnilockKeyController,
    GetOmnilockKeyListController,
  ],
  providers: [
    PutOmnilockKeySendUseCase,
    DeleteOmnilockKeyUseCase,
    GetOmnilockKeyListUseCase,
  ],
  exports: [
    PutOmnilockKeySendUseCase,
    DeleteOmnilockKeyUseCase,
    GetOmnilockKeyListUseCase,
  ],
})
export class OmnilockKeyModule {}
