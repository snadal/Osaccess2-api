import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { EmailTemplate } from 'src/modules/core/email-template/entities/email-template.entity';
import { GetEmailTemplateDto } from 'src/modules/core/email-template/queries/get-email-template/get-email-template.dto';
import { GetEmailTemplateUseCase } from 'src/modules/core/email-template/queries/get-email-template/get-email-template.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class GetEmailTemplateController {
  constructor(
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/email-templates/reference/:reference')
  async getEmailTemplateByReference(
    @Param('reference') reference: string,
    @Query() getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<{ data: EmailTemplate }> {
    getEmailTemplateDto.reference = reference;
    return this.getEmailTemplateUseCase.execute(getEmailTemplateDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/email-templates/:id')
  async getEmailTemplate(
    @Param('id') id: number,
    @Query() getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<{ data: EmailTemplate }> {
    getEmailTemplateDto.id = id;
    return this.getEmailTemplateUseCase.execute(getEmailTemplateDto);
  }
}
