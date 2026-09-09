import { Module } from '@nestjs/common';

// import { AuthModule } from './auth/auth.module'; // Legacy auth module (disabled)
import { EdgeExtensionModule } from './edge/edge.module';
import { FacilitiesExtensionModule } from './facilities/facilities.module';
import { HotelExtensionModule } from './hotel/hotel.module';
import { IamExtensionModule } from './iam/iam.module';
import { ObservabilityExtensionModule } from './observability/observability.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { RootExtensionModule } from './root/root.module';
import { StaffExtensionModule } from './staff/staff.module';
import { UpkeyExtensionModule } from './upkey/upkey.module';

@Module({
  imports: [
    // AuthModule,
    IamExtensionModule,
    EdgeExtensionModule,
    HotelExtensionModule,
    ObservabilityExtensionModule,
    OmnilockExtensionModule,
    RootExtensionModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
    UpkeyExtensionModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    // AuthModule,
    IamExtensionModule,
    EdgeExtensionModule,
    HotelExtensionModule,
    ObservabilityExtensionModule,
    OmnilockExtensionModule,
    RootExtensionModule,
    StaffExtensionModule,
    FacilitiesExtensionModule,
    UpkeyExtensionModule,
  ],
})
export class ExtensionsModule {}
