import { Module } from '@nestjs/common';
import { OmnilockModule } from './omnilock/omnilock.module';
import { ScienerModule } from './sciener/sciener.module';
import { AWSModule } from './aws/aws.module';

@Module({
  imports: [AWSModule, OmnilockModule, ScienerModule],
  controllers: [],
  providers: [],
  exports: [AWSModule, OmnilockModule, ScienerModule],
})
export class ServicesModule {}
