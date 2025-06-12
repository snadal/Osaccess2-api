import { Module } from '@nestjs/common';
import { PostEmailTemplateController } from './commands/post-email-template/post-email-template.controller';
import { PostEmailTemplateUseCase } from './commands/post-email-template/post-email-template.use-case';
import { TenantModule } from '../tenant/tenant.module';
import { GetEmailTemplateListController } from './queries/get-email-template-list/get-email-template-list.controller';
import { GetEmailTemplateListUseCase } from './queries/get-email-template-list/get-email-template-list.use-case';
import { GetEmailTemplateUseCase } from './queries/get-email-template/get-email-template.use-case';
import { GetEmailTemplateController } from './queries/get-email-template/get-email-template.controller';
import { GetEmailTemplateByReferenceController } from './queries/get-email-template-reference/get-email-template-by-reference.controller';
import { GetEmailTemplateByReferenceUseCase } from './queries/get-email-template-reference/get-email-template-by-reference.use-case';
import { PutEmailTemplateController } from './commands/put-email-template/put-email-template.controller';
import { PutEmailTemplateUseCase } from './commands/put-email-template/put-email-template.use-case';

@Module({
  imports: [TenantModule],
  controllers: [
    PostEmailTemplateController,
    GetEmailTemplateListController,
    GetEmailTemplateController,
    GetEmailTemplateByReferenceController,
    PutEmailTemplateController,
  ],
  providers: [
    PostEmailTemplateUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    GetEmailTemplateByReferenceUseCase,
    PutEmailTemplateUseCase,
  ],
  exports: [
    PostEmailTemplateUseCase,
    GetEmailTemplateListUseCase,
    GetEmailTemplateUseCase,
    GetEmailTemplateByReferenceUseCase,
    PutEmailTemplateUseCase,
  ],
})
export class EmailTemplateModule {}
