import { Module } from '@nestjs/common';
import { OmnilockModule } from './omnilock/omnilock.module';
import { ScienerModule } from './sciener/sciener.module';
import { AWSModule } from './aws/aws.module';
import { CardOSAccessModule } from './card-os-access/card-os-access.module';

@Module({
  imports: [AWSModule, OmnilockModule, ScienerModule, CardOSAccessModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, ScienerModule, CardOSAccessModule],
})
export class ServicesModule {}
