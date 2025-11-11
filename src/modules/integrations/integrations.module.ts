import { Module } from '@nestjs/common';

import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './cardosaccess/cardosaccess.module';
import { OmnilockModule } from './omnilock/omnilock.module';

@Module({
  imports: [AWSModule, OmnilockModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, CardOSAccessModule],
})
export class IntegrationsModule {}
