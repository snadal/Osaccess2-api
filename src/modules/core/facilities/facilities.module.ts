import { Module } from '@nestjs/common';

import { DevicesModule } from '../devices/devices.module';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

@Module({
  imports: [DevicesModule, InfrastructureModule],
  exports: [DevicesModule, InfrastructureModule],
})
export class FacilitiesModule {}
