import { Module } from '@nestjs/common';
import { LockSlotsModule } from 'src/modules/core/lock-slots/lock-slots.module';

@Module({
  imports: [LockSlotsModule],
  controllers: [],
  providers: [],
  exports: [],
})
export class CardOSAccessUtilsModule {}
