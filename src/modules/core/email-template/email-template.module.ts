import { Module } from '@nestjs/common';
import { PostEmailTemplateController } from './commands/post-email-template/post-email-template.controller';
import { PostEmailTemplateUseCase } from './commands/post-email-template/post-email-template.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { GetEmailTemplateListController } from './queries/get-email-template-list/get-email-template-list.controller';
import { GetEmailTemplateListUseCase } from './queries/get-email-template-list/get-email-template-list.use-case';
import { GetEmailTemplateUseCase } from './queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateController } from './queries/get-email-template/get-email-template.controller';
import { PutEmailTemplateController } from './commands/put-email-template/put-email-template.controller';
import { PutEmailTemplateUseCase } from './commands/put-email-template/put-email-template.use-case';

@Module({
  imports: [TenantModule],
  controllers: [
    PostEmailTemplateController,
    GetEmailTemplateListController,
    GetEmailTemplateController,
    PutEmailTemplateController,
  ],
  providers: [
    PostEmailTemplateUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    PutEmailTemplateUseCase,
  ],
  exports: [
    PostEmailTemplateUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    PutEmailTemplateUseCase,
  ],
})
export class EmailTemplateModule {}
