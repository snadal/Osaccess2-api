import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesManagementModule } from './facilities-management/facilities-management.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { ObservabilityModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { SessionManagementModule } from './session-management/session-management.module';
import { StaffManagementModule } from './staff-management/staff-management.module';

@Module({
  imports: [
    AuthModule,
    DebugToolsModule,
    HotelManagementModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    SessionManagementModule,
    FacilitiesManagementModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AuthModule,
    DebugToolsModule,
    HotelManagementModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    SessionManagementModule,
    FacilitiesManagementModule,
  ],
})
export class ExtensionsModule {}
