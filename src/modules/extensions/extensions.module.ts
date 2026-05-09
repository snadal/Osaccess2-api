import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesExtensionModule } from './facilities/facilities.module';
import { HotelExtensionModule } from './hotel/hotel.module';
import { ObservabilityModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { SessionManagementModule } from './session-management/session-management.module';
import { StaffExtensionModule } from './staff/staff.module';

@Module({
  imports: [
    AuthModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffExtensionModule,
    SessionManagementModule,
    FacilitiesExtensionModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AuthModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffExtensionModule,
    SessionManagementModule,
    FacilitiesExtensionModule,
  ],
})
export class ExtensionsModule {}
