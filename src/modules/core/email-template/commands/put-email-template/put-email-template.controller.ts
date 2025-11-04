import { Body, Controller, Param, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutEmailTemplateDto } from 'src/modules/core/email-template/commands/put-email-template/put-email-template.dto';
import { PutEmailTemplateUseCase } from 'src/modules/core/email-template/commands/put-email-template/put-email-template.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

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
