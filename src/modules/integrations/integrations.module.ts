import { Module } from '@nestjs/common';

import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './cardosaccess/cardosaccess.module';
import { OmnilockModule } from './omnilock/omnilock.module';
import { OSAdminIntegrationsModule } from './osadmin/osadmin-integrations.module';

@Module({
  imports: [
    AWSModule,
    OmnilockModule,
    CardOSAccessModule,
    OSAdminIntegrationsModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AWSModule,
    OmnilockModule,
    CardOSAccessModule,
    OSAdminIntegrationsModule,
  ],
})
export class IntegrationsModule {}
