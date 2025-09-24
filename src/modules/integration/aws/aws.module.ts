import { Module } from '@nestjs/common';
import { SESModule } from './ses/ses.module';

@Module({
  imports: [SESModule],
  controllers: [],
  providers: [],
  exports: [SESModule],
})
export class AWSModule {}
