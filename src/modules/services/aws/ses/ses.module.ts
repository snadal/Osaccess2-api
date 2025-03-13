import { Module } from '@nestjs/common';
import { PostSESSendEmailController } from './post-ses-send-email/post-ses-send-email.controller';
import { PostSESSendEmailUseCase } from './post-ses-send-email/post-ses-send-email.use-case';

@Module({
  controllers: [PostSESSendEmailController],
  providers: [PostSESSendEmailUseCase],
  exports: [PostSESSendEmailUseCase],
})
export class SESModule {}
