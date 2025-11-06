import { Module } from '@nestjs/common';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { GetCardOsAccessCardUpsmParamsController } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.controller';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';

@Module({
  imports: [LockSlotModule],
  controllers: [GetCardOsAccessCardUpsmParamsController],
  providers: [GetCardOsAccessCardUpsmParamsUseCase],
  exports: [GetCardOsAccessCardUpsmParamsUseCase],
})
export class CardOSAccessModule {}
