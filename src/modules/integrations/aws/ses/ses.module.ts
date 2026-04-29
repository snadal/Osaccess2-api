import { Module } from '@nestjs/common';
// import { PostSESSendEmailController } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.controller';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';

@Module({
  // controllers: [PostSESSendEmailController],
  controllers: [],
  providers: [PostSESSendEmailUseCase],
  exports: [PostSESSendEmailUseCase],
})
export class SESModule {}
