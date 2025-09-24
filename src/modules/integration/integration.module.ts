import { Module } from '@nestjs/common';
import { OmnilockModule } from './omnilock/omnilock.module';
import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './cardosaccess/cardosaccess.module';

@Module({
  imports: [AWSModule, OmnilockModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, CardOSAccessModule],
})
export class IntegrationModule {}
