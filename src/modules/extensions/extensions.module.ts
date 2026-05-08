import { Module } from '@nestjs/common';

// import { AuthModule } from './auth/auth.module'; // Legacy auth module (disabled)
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesManagementModule } from './facilities-management/facilities-management.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { IamModule } from './iam/iam.module';
import { ObservabilityModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { StaffManagementModule } from './staff-management/staff-management.module';

@Module({
  imports: [
    // AuthModule,
    IamModule,
    DebugToolsModule,
    HotelManagementModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    FacilitiesManagementModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    // AuthModule,
    IamModule,
    DebugToolsModule,
    HotelManagementModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffManagementModule,
    FacilitiesManagementModule,
  ],
})
export class ExtensionsModule {}
