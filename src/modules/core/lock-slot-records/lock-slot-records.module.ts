import { Module } from '@nestjs/common';
import { KeysModule } from 'src/modules/core/keys/keys.module';
import { LockModule } from 'src/modules/core/lock/lock.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { CreateLockSlotRecordController } from './use-cases/create-lock-slot-record/create-lock-slot-record.controller';
import { CreateLockSlotRecordUseCase } from './use-cases/create-lock-slot-record/create-lock-slot-record.use-case';
import { GetLockSlotRecordController } from './use-cases/get-lock-slot-record/get-lock-slot-record.controller';
import { GetLockSlotRecordUseCase } from './use-cases/get-lock-slot-record/get-lock-slot-record.use-case';
import { ListLockSlotRecordsController } from './use-cases/list-lock-slot-records/list-lock-slot-records.controller';
import { ListLockSlotRecordsUseCase } from './use-cases/list-lock-slot-records/list-lock-slot-records.use-case';

@Module({
  imports: [
    RepositoryModule,
    LockModule,
    LockSlotModule,
    KeysModule,
    ConsoleLoggerModule,
  ],
  controllers: [
    CreateLockSlotRecordController,
    GetLockSlotRecordController,
    ListLockSlotRecordsController,
  ],
  providers: [
    CreateLockSlotRecordUseCase,
    GetLockSlotRecordUseCase,
    ListLockSlotRecordsUseCase,
  ],
  exports: [
    CreateLockSlotRecordUseCase,
    GetLockSlotRecordUseCase,
    ListLockSlotRecordsUseCase,
  ],
})
export class LockSlotRecordsModule {}
