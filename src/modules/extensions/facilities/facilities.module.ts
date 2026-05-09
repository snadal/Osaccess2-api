import { Module } from '@nestjs/common';

import { DevicesModule } from './devices/devices.module';
import { InfrastructureModule } from './infrastructure/infrastructure.module';

@Module({
  imports: [InfrastructureModule, DevicesModule],
  exports: [InfrastructureModule, DevicesModule],
})
/** Facilities extension API (`/extensions/facilities/*`). Not to be confused with the core `FacilitiesModule` under `core/facilities`. */
export class FacilitiesExtensionModule {}
