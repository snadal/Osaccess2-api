import { Module } from '@nestjs/common';
import { OmnilockModule } from './omnilock/omnilock.module';
import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './card-os-access/card-os-access.module';
import { OSAdminModule } from './os-admin/os-admin.module';

@Module({
  imports: [
    OSAdminModule,
    AWSModule,
    OmnilockModule,
    CardOSAccessModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    OSAdminModule,
    AWSModule,
    OmnilockModule,
    CardOSAccessModule,
  ],
})
export class ServicesModule {}
