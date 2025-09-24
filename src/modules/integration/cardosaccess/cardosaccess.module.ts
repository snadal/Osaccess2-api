import { Module } from '@nestjs/common';
import { GetCardOsAccessCardUpsmParamsController } from './get-cardupsm-params/get-cardupsm-params.controller';
import { GetCardOsAccessCardUpsmParamsUseCase } from './get-cardupsm-params/get-cardupsm-params.use-case';
import { LogModule } from 'src/modules/core/log/log.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';

@Module({
  imports: [LogModule, LockSlotModule],
  controllers: [GetCardOsAccessCardUpsmParamsController],
  providers: [GetCardOsAccessCardUpsmParamsUseCase],
  exports: [GetCardOsAccessCardUpsmParamsUseCase],
})
export class CardOSAccessModule {}
