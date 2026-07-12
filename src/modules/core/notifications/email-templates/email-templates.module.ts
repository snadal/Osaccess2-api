import { Module } from '@nestjs/common';
import { GetEmailTemplateController } from 'src/modules/core/notifications/email-templates/use-cases/get-email-template/get-email-template.controller';
import { GetEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/get-email-template/get-email-template.use-case';
import { ListEmailTemplatesController } from 'src/modules/core/notifications/email-templates/use-cases/list-email-templates/list-email-templates.controller';
import { ListEmailTemplatesUseCase } from 'src/modules/core/notifications/email-templates/use-cases/list-email-templates/list-email-templates.use-case';
import { SettingsModule } from 'src/modules/core/organization/settings/settings.module';
import { SESModule } from 'src/modules/integrations/aws/ses/ses.module';
import { OSAdminOsaccessDefaultEmailTemplatesModule } from 'src/modules/integrations/osadmin/osaccess-default-email-templates/osadmin-osaccess-default-email-templates.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

import { PostEmailTemplateSendUseCase } from './use-cases/post-email-template-send/post-email-template-send.use-case';
import { PullEmailTemplateController } from './use-cases/pull-email-template/pull-email-template.controller';
import { PullEmailTemplateUseCase } from './use-cases/pull-email-template/pull-email-template.use-case';
import { SelectEmailTemplateAndSendUseCase } from './use-cases/select-email-template-and-send/select-email-template-and-send.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    SettingsModule,
    SESModule,
    OSAdminOsaccessDefaultEmailTemplatesModule,
  ],
  controllers: [
    ListEmailTemplatesController,
    GetEmailTemplateController,
    PullEmailTemplateController,
  ],
  providers: [
    PostEmailTemplateSendUseCase,
    ListEmailTemplatesUseCase,
    GetEmailTemplateUseCase,
    PullEmailTemplateUseCase,
    SelectEmailTemplateAndSendUseCase,
  ],
  exports: [
    PostEmailTemplateSendUseCase,
    ListEmailTemplatesUseCase,
    GetEmailTemplateUseCase,
    PullEmailTemplateUseCase,
    SelectEmailTemplateAndSendUseCase,
  ],
})
export class EmailTemplatesModule {}
