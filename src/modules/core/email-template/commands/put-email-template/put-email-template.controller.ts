import { Body, Controller, Put } from '@nestjs/common';
import { PutEmailTemplateUseCase } from './put-email-template.use-case';
import { PutEmailTemplateDto } from './put-email-template.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PutEmailTemplateController {
  constructor(
    private readonly putEmailTemplateUseCase: PutEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('email-templates')
  async putEmailTemplate(@Body() putEmailTemplateDto: PutEmailTemplateDto) {
    return this.putEmailTemplateUseCase.execute(putEmailTemplateDto);
  }
}
