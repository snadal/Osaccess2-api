import { Body, Controller, Param, Put } from '@nestjs/common';
import { PutEmailTemplateUseCase } from './put-email-template.use-case';
import { PutEmailTemplateDto } from './put-email-template.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PutEmailTemplateController {
  constructor(
    private readonly putEmailTemplateUseCase: PutEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/email-templates/:id')
  async putEmailTemplate(
    @Param('id') id: string,
    @Body() putEmailTemplateDto: PutEmailTemplateDto,
  ): Promise<any> {
    putEmailTemplateDto.id = parseInt(id);
    return this.putEmailTemplateUseCase.execute(putEmailTemplateDto);
  }
}
