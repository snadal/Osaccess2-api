import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockGetClientHotelInfoController } from './use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.controller';
import { OmnilockGetClientHotelInfoUseCase } from './use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';

@Module({
  imports: [OmnilockSharedModule],
  // controllers: [OmnilockGetClientHotelInfoController],
  controllers: [],
  providers: [OmnilockGetClientHotelInfoUseCase],
  exports: [OmnilockGetClientHotelInfoUseCase],
})
export class OmnilockClientsModule {}
