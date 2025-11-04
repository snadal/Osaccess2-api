import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetEmailTemplateListDto } from 'src/modules/core/email-template/queries/get-email-template-list/get-email-template-list.dto';
import { GetEmailTemplateListUseCase } from 'src/modules/core/email-template/queries/get-email-template-list/get-email-template-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class GetEmailTemplateListController {
  constructor(
    private readonly getEmailTemplateListUseCase: GetEmailTemplateListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/email-templates')
  async getEmailTemplateList(
    @Query() getEmailTemplateListDto: GetEmailTemplateListDto,
  ): Promise<any> {
    return this.getEmailTemplateListUseCase.execute(getEmailTemplateListDto);
  }
}
