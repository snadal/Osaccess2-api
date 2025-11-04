import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteEmailTemplateUseCase } from 'src/modules/core/email-template/commands/delete-email-template/delete-email-template.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class DeleteEmailTemplateController {
  constructor(
    private readonly deleteEmailTemplateUseCase: DeleteEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/email-templates/:id')
  async deleteEmailTemplate(
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    const deleteEmailTemplateDto = { id: parseInt(id) };

    return await this.deleteEmailTemplateUseCase.execute(
      deleteEmailTemplateDto,
    );
  }
}
