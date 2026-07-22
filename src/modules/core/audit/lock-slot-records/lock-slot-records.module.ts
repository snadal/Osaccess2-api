import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { LocksModule } from 'src/modules/core/facilities/devices/locks/locks.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateLockSlotRecordUseCase } from './use-cases/create-lock-slot-record/create-lock-slot-record.use-case';
import { GetLockSlotRecordController } from './use-cases/get-lock-slot-record/get-lock-slot-record.controller';
import { GetLockSlotRecordUseCase } from './use-cases/get-lock-slot-record/get-lock-slot-record.use-case';
import { ListLockSlotRecordsController } from './use-cases/list-lock-slot-records/list-lock-slot-records.controller';
import { ListLockSlotRecordsUseCase } from './use-cases/list-lock-slot-records/list-lock-slot-records.use-case';
import { SyncLockSlotRecordsOmnilockController } from './use-cases/sync-lock-slot-records-omnilock/sync-lock-slot-records-omnilock.controller';
import { SyncLockSlotRecordsOmnilockDispatcher } from './use-cases/sync-lock-slot-records-omnilock/sync-lock-slot-records-omnilock.dispatcher';
import { SyncLockSlotRecordsOmnilockUseCase } from './use-cases/sync-lock-slot-records-omnilock/sync-lock-slot-records-omnilock.use-case';

@Module({
  imports: [
    RepositoryModule,
    LocksModule,
    LockSlotsModule,
    AccessKeysModule,
    UsersModule,
    OmnilockModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    GetLockSlotRecordController,
    ListLockSlotRecordsController,
    SyncLockSlotRecordsOmnilockController,
  ],
  providers: [
    CreateLockSlotRecordUseCase,
    GetLockSlotRecordUseCase,
    ListLockSlotRecordsUseCase,
    SyncLockSlotRecordsOmnilockDispatcher,
    SyncLockSlotRecordsOmnilockUseCase,
  ],
  exports: [
    CreateLockSlotRecordUseCase,
    GetLockSlotRecordUseCase,
    ListLockSlotRecordsUseCase,
    SyncLockSlotRecordsOmnilockUseCase,
  ],
})
export class LockSlotRecordsModule {}
