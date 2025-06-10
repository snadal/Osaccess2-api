import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetEmailTemplateByReferenceUseCase } from './get-email-template-by-reference.use-case';
import { GetEmailTemplateByReferenceDto } from './get-email-template-by-reference.dto';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { EmailTemplate } from '../../entities/email-template.entity';

@SwaggerDecorator('Core - Email Template')
@Controller()
export class GetEmailTemplateByReferenceController {
  constructor(
    private readonly getByReferenceUseCase: GetEmailTemplateByReferenceUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('email-template/reference/:reference')
  async getByReference(
    @Param('reference') reference: string,
    @Query() getEmailTemplateByReferenceDto: GetEmailTemplateByReferenceDto,
  ): Promise<any> {
    getEmailTemplateByReferenceDto.reference = reference;
    return this.getByReferenceUseCase.execute(getEmailTemplateByReferenceDto);
  }
}
