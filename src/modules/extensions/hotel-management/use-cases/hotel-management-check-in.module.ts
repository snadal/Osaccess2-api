import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { GenerateHotelManagementCheckInController } from './generate-hotel-management-check-in/generate-hotel-management-check-in.controller';
import { GenerateHotelManagementCheckInUseCase } from './generate-hotel-management-check-in/generate-hotel-management-check-in.use-case';

@Module({
  imports: [CoreModule],
  controllers: [GenerateHotelManagementCheckInController],
  providers: [GenerateHotelManagementCheckInUseCase],
  exports: [GenerateHotelManagementCheckInUseCase],
})
export class HotelManagementCheckInModule {}
