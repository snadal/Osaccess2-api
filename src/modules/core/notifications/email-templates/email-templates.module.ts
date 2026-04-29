import { Module } from '@nestjs/common';
// import { CreateEmailTemplateController } from 'src/modules/core/notifications/email-templates/use-cases/create-email-template/create-email-template.controller';
import { CreateEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/create-email-template/create-email-template.use-case';
// import { DeleteEmailTemplateController } from 'src/modules/core/notifications/email-templates/use-cases/delete-email-template/delete-email-template.controller';
import { DeleteEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/delete-email-template/delete-email-template.use-case';
// import { GetEmailTemplateController } from 'src/modules/core/notifications/email-templates/use-cases/get-email-template/get-email-template.controller';
import { GetEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/get-email-template/get-email-template.use-case';
// import { ListEmailTemplatesController } from 'src/modules/core/notifications/email-templates/use-cases/list-email-templates/list-email-templates.controller';
import { ListEmailTemplatesUseCase } from 'src/modules/core/notifications/email-templates/use-cases/list-email-templates/list-email-templates.use-case';
// import { UpdateEmailTemplateController } from 'src/modules/core/notifications/email-templates/use-cases/update-email-template/update-email-template.controller';
import { UpdateEmailTemplateUseCase } from 'src/modules/core/notifications/email-templates/use-cases/update-email-template/update-email-template.use-case';
import { SESModule } from 'src/modules/integrations/aws/ses/ses.module';
import { OSAdminOsaccessDefaultEmailTemplatesModule } from 'src/modules/integrations/osadmin/osaccess-default-email-templates/osadmin-osaccess-default-email-templates.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

// import { PostEmailTemplateSendController } from './use-cases/post-email-template-send/post-email-template-send.controller';
import { PostEmailTemplateSendUseCase } from './use-cases/post-email-template-send/post-email-template-send.use-case';
// import { PullEmailTemplateController } from './use-cases/pull-email-template/pull-email-template.controller';
import { PullEmailTemplateUseCase } from './use-cases/pull-email-template/pull-email-template.use-case';
// import { SelectEmailTemplateAndSendController } from './use-cases/select-email-template-and-send/select-email-template-and-send.controller';
import { SelectEmailTemplateAndSendUseCase } from './use-cases/select-email-template-and-send/select-email-template-and-send.use-case';

@Module({
  imports: [
    RepositoryModule,
    ConsoleLoggerModule,
    SESModule,
    OSAdminOsaccessDefaultEmailTemplatesModule,
  ],
  // controllers: [
  //   CreateEmailTemplateController,
  //   PostEmailTemplateSendController,
  //   ListEmailTemplatesController,
  //   GetEmailTemplateController,
  //   UpdateEmailTemplateController,
  //   DeleteEmailTemplateController,
  //   PullEmailTemplateController,
  //   SelectEmailTemplateAndSendController,
  // ],
  controllers: [],
  providers: [
    CreateEmailTemplateUseCase,
    PostEmailTemplateSendUseCase,
    ListEmailTemplatesUseCase,
    GetEmailTemplateUseCase,
    UpdateEmailTemplateUseCase,
    DeleteEmailTemplateUseCase,
    PullEmailTemplateUseCase,
    SelectEmailTemplateAndSendUseCase,
  ],
  exports: [
    CreateEmailTemplateUseCase,
    PostEmailTemplateSendUseCase,
    ListEmailTemplatesUseCase,
    GetEmailTemplateUseCase,
    UpdateEmailTemplateUseCase,
    DeleteEmailTemplateUseCase,
    PullEmailTemplateUseCase,
    SelectEmailTemplateAndSendUseCase,
  ],
})
export class EmailTemplatesModule {}
