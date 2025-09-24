import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetEmailTemplateListUseCase } from './get-email-template-list.use-case';
import { GetEmailTemplateListDto } from './get-email-template-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { ApiOperation, ApiQuery } from '@nestjs/swagger';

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
  ) {
    return this.getEmailTemplateListUseCase.execute(getEmailTemplateListDto);
  }
}
