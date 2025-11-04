import { Module } from '@nestjs/common';
import { AWSModule } from 'src/modules/integrations/aws/aws.module';
import { CardOSAccessModule } from 'src/modules/integrations/cardosaccess/cardosaccess.module';
import { OmnilockModule } from 'src/modules/integrations/omnilock/omnilock.module';

@Module({
  imports: [AWSModule, OmnilockModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, CardOSAccessModule],
})
export class IntegrationsModule {}
