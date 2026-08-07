import { Module } from '@nestjs/common';
import { OmnilockClientsModule } from 'src/modules/integrations/omnilock/modules/clients/omnilock-clients.module';

import { UpkeyGetOmnilockClientHotelInfoController } from './use-cases/upkey-get-omnilock-client-hotel-info/upkey-get-omnilock-client-hotel-info.controller';
import { UpkeyGetOmnilockClientHotelInfoUseCase } from './use-cases/upkey-get-omnilock-client-hotel-info/upkey-get-omnilock-client-hotel-info.use-case';

@Module({
  imports: [OmnilockClientsModule],
  controllers: [UpkeyGetOmnilockClientHotelInfoController],
  providers: [UpkeyGetOmnilockClientHotelInfoUseCase],
  exports: [UpkeyGetOmnilockClientHotelInfoUseCase],
})
export class UpkeyOmnilockClientsModule {}
