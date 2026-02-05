import { Module } from '@nestjs/common';
import { OmnilockGetClientHotelInfoUseCase } from './use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { OmnilockGetClientHotelInfoController } from './use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.controller';
import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';

@Module({
  imports: [OmnilockSharedModule],
  controllers: [OmnilockGetClientHotelInfoController],
  providers: [OmnilockGetClientHotelInfoUseCase],
  exports: [OmnilockGetClientHotelInfoUseCase],
})
export class OmnilockClientModule {}
