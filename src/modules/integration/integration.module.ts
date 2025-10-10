import { Module } from '@nestjs/common';
import { AWSModule } from 'src/modules/integration/aws/aws.module';
import { CardOSAccessModule } from 'src/modules/integration/cardosaccess/cardosaccess.module';
import { OmnilockModule } from 'src/modules/integration/omnilock/omnilock.module';

@Module({
  imports: [AWSModule, OmnilockModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, CardOSAccessModule],
})
export class IntegrationModule {}
