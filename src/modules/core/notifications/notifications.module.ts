import { Module } from '@nestjs/common';

import { EmailTemplatesModule } from './email-templates/email-templates.module';

@Module({
  imports: [EmailTemplatesModule],
  exports: [EmailTemplatesModule],
})
export class NotificationsModule {}
