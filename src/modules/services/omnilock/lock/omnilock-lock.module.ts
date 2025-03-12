import { Module } from '@nestjs/common';
import { GetOmnilockLockListController } from './get-omnilock-lock-list/get-omnilock-lock-list.controller';
import { GetOmnilockLockListUseCase } from './get-omnilock-lock-list/get-omnilock-lock-list.use-case';
import { LogModule } from 'src/modules/core/log/log.module';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [GetOmnilockLockListController],
  providers: [GetOmnilockLockListUseCase],
  exports: [GetOmnilockLockListUseCase],
})
export class OmnilockLockModule {}
