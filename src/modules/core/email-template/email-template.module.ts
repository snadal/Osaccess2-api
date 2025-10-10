import { Module } from '@nestjs/common';
import { PostEmailTemplateController } from './commands/post-email-template/post-email-template.controller';
import { PostEmailTemplateUseCase } from './commands/post-email-template/post-email-template.use-case';
import { PostEmailTemplateSendController } from './commands/post-email-template-send/post-email-template-send.controller';
import { PostEmailTemplateSendUseCase } from './commands/post-email-template-send/post-email-template-send.use-case';
import { GetEmailTemplateListController } from './queries/get-email-template-list/get-email-template-list.controller';
import { GetEmailTemplateListUseCase } from './queries/get-email-template-list/get-email-template-list.use-case';
import { GetEmailTemplateUseCase } from './queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateController } from './queries/get-email-template/get-email-template.controller';
import { PutEmailTemplateController } from './commands/put-email-template/put-email-template.controller';
import { PutEmailTemplateUseCase } from './commands/put-email-template/put-email-template.use-case';
import { DeleteEmailTemplateController } from './commands/delete-email-template/delete-email-template.controller';
import { DeleteEmailTemplateUseCase } from './commands/delete-email-template/delete-email-template.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { LogModule } from '../log/log.module';
import { SESModule } from 'src/modules/integration/aws/ses/ses.module';

@Module({
  imports: [RepositoryModule, LogModule, SESModule],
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
