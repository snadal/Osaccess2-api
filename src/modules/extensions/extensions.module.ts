import { Module } from '@nestjs/common';

// import { AuthModule } from './auth/auth.module'; // Legacy auth module (disabled)
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesExtensionModule } from './facilities/facilities.module';
import { HotelExtensionModule } from './hotel/hotel.module';
import { IamModule } from './iam/iam.module';
import { ObservabilityModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootModule } from './root/root.module';
import { StaffExtensionModule } from './staff/staff.module';

@Module({
  imports: [
    // AuthModule,
    IamModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    // AuthModule,
    IamModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityModule,
    OmnilockExtensionModule,
    RootModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
  ],
})
export class ExtensionsModule {}
