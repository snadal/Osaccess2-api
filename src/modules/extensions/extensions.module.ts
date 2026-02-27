import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { StaffManagementModule } from './staff-management/staff-management.module';

@Module({
  imports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    MonitoringModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    MonitoringModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
  ],
})
export class ExtensionsModule {}
