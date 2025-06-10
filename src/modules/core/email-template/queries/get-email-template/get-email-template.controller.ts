import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';

import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateUseCase } from './get-email-template.use-case';
import { GetEmailTemplateDto } from './get-email-template.dto';

@SwaggerDecorator('Core - Email Template')
@Controller()
export class GetEmailTemplateController {
  constructor(
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('email-template/:id')
  async getEmailTemplate(
    @Param('id') id: number, // eliminado aqui el dto porque solo ha un dto : id
    @Query() getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<EmailTemplate> {
    getEmailTemplateDto.id = id;
    return this.getEmailTemplateUseCase.execute(getEmailTemplateDto);
  }
}
