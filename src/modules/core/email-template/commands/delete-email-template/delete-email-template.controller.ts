import { Controller, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { DeleteEmailTemplateDto } from './delete-email-template.dto';
import { DeleteEmailTemplateUseCase } from './delete-email-template.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class DeleteEmailTemplateController {
  constructor(
    private readonly deleteEmailTemplateUseCase: DeleteEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('email-templates/:id')
  async deleteEmailTemplate(
    @Param('id', ParseIntPipe) id: number,
    @Body() deleteEmailTemplateDto: DeleteEmailTemplateDto,
  ): Promise<{ message: string }> {
    deleteEmailTemplateDto.id = id;
    return await this.deleteEmailTemplateUseCase.execute(
      deleteEmailTemplateDto,
    );
  }
}
