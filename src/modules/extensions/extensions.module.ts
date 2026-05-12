import { Module } from '@nestjs/common';

// import { AuthModule } from './auth/auth.module'; // Legacy auth module (disabled)
import { DebugToolsModule } from './debug-tools/debug-tools.module';
import { FacilitiesExtensionModule } from './facilities/facilities.module';
import { HotelExtensionModule } from './hotel/hotel.module';
import { IamExtensionModule } from './iam/iam.module';
import { ObservabilityExtensionModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootExtensionModule } from './root/root.module';
import { StaffExtensionModule } from './staff/staff.module';

@Module({
  imports: [
    // AuthModule,
    IamExtensionModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityExtensionModule,
    OmnilockExtensionModule,
    RootExtensionModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    // AuthModule,
    IamExtensionModule,
    DebugToolsModule,
    HotelExtensionModule,
    ObservabilityExtensionModule,
    OmnilockExtensionModule,
    RootExtensionModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
  ],
})
export class ExtensionsModule {}
