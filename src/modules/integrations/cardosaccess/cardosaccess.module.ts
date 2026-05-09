import { Module } from '@nestjs/common';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';
// import { GetCardOsAccessCardUpsmParamsController } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.controller';
import { GetCardOsAccessCardUpsmParamsUseCase } from 'src/modules/integrations/cardosaccess/get-cardupsm-params/get-cardupsm-params.use-case';

@Module({
  imports: [LockSlotsModule],
  // controllers: [GetCardOsAccessCardUpsmParamsController],
  providers: [GetCardOsAccessCardUpsmParamsUseCase],
  exports: [GetCardOsAccessCardUpsmParamsUseCase],
})
export class CardOSAccessModule {}
