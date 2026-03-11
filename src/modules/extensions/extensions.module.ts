import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesManagementModule } from './facilities-management/facilities-management.module';
import { HealthModule } from './health/health.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { SessionManagementModule } from './session-management/session-management.module';
import { StaffManagementModule } from './staff-management/staff-management.module';

@Module({
  imports: [
    HealthModule,
    AuthModule,
    DebugToolsModule,
    HotelManagementModule,
    MonitoringModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    SessionManagementModule,
    FacilitiesManagementModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    HealthModule,
    AuthModule,
    DebugToolsModule,
    HotelManagementModule,
    MonitoringModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    SessionManagementModule,
    FacilitiesManagementModule,
  ],
})
export class ExtensionsModule {}
