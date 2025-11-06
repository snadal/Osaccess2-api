import { Module } from '@nestjs/common';
import { DeleteEmailTemplateController } from 'src/modules/core/email-template/commands/delete-email-template/delete-email-template.controller';
import { DeleteEmailTemplateUseCase } from 'src/modules/core/email-template/commands/delete-email-template/delete-email-template.use-case';
import { PostEmailTemplateController } from 'src/modules/core/email-template/commands/post-email-template/post-email-template.controller';
import { PostEmailTemplateUseCase } from 'src/modules/core/email-template/commands/post-email-template/post-email-template.use-case';
import { PostEmailTemplateSendController } from 'src/modules/core/email-template/commands/post-email-template-send/post-email-template-send.controller';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/email-template/commands/post-email-template-send/post-email-template-send.use-case';
import { PutEmailTemplateController } from 'src/modules/core/email-template/commands/put-email-template/put-email-template.controller';
import { PutEmailTemplateUseCase } from 'src/modules/core/email-template/commands/put-email-template/put-email-template.use-case';
import { GetEmailTemplateController } from 'src/modules/core/email-template/queries/get-email-template/get-email-template.controller';
import { GetEmailTemplateUseCase } from 'src/modules/core/email-template/queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateListController } from 'src/modules/core/email-template/queries/get-email-template-list/get-email-template-list.controller';
import { GetEmailTemplateListUseCase } from 'src/modules/core/email-template/queries/get-email-template-list/get-email-template-list.use-case';
import { SESModule } from 'src/modules/integrations/aws/ses/ses.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule, SESModule],
  controllers: [
    PostEmailTemplateController,
    PostEmailTemplateSendController,
    GetEmailTemplateListController,
    GetEmailTemplateController,
    PutEmailTemplateController,
    DeleteEmailTemplateController,
  ],
  providers: [
    PostEmailTemplateUseCase,
    PostEmailTemplateSendUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    PutEmailTemplateUseCase,
    DeleteEmailTemplateUseCase,
  ],
  exports: [
    PostEmailTemplateUseCase,
    PostEmailTemplateSendUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    PutEmailTemplateUseCase,
    DeleteEmailTemplateUseCase,
  ],
})
export class EmailTemplateModule {}
