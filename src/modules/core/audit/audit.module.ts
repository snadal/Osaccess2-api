import { Module } from '@nestjs/common';

import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';

@Module({
  imports: [LockSlotRecordsModule],
  exports: [LockSlotRecordsModule],
})
export class AuditModule {}
