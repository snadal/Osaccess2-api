import { Module } from '@nestjs/common';
import { KeyModule } from 'src/modules/core/key/key.module';
import { LockModule } from 'src/modules/core/lock/lock.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { PostLockSlotActivityController } from 'src/modules/core/lock-slot-activity/commands/post-lock-activity/post-lock-slot-activity.controller';
import { PostLockSlotActivityUseCase } from 'src/modules/core/lock-slot-activity/commands/post-lock-activity/post-lock-slot-activity.use-case';
import { GetLockSlotActivityListController } from 'src/modules/core/lock-slot-activity/queries/get-lock-slot-activity-list/get-lock-slot-activity-list.controller';
import { GetLockSlotActivityListUseCase } from 'src/modules/core/lock-slot-activity/queries/get-lock-slot-activity-list/get-lock-slot-activity-list.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [
    RepositoryModule,
    LockModule,
    LockSlotModule,
    KeyModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    PostLockSlotActivityController,
    GetLockSlotActivityListController,
  ],
  providers: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
  exports: [PostLockSlotActivityUseCase, GetLockSlotActivityListUseCase],
})
export class LockSlotActivityModule {}
