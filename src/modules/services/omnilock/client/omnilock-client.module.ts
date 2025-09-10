import { Module } from '@nestjs/common';
import { LogModule } from 'src/modules/core/log/log.module';
import { GetOmnilockClientHotelInfoController } from './queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.controller';
import { GetOmnilockClientHotelInfoUseCase } from './queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { OmnilockManagerModule } from '../manager/get-omnilock-credentials/omnilock-manager.module';

@Module({
  imports: [LogModule, OmnilockManagerModule],
  controllers: [GetOmnilockClientHotelInfoController],
  providers: [GetOmnilockClientHotelInfoUseCase],
  exports: [GetOmnilockClientHotelInfoUseCase],
})
export class OmnilockClientModule {}
