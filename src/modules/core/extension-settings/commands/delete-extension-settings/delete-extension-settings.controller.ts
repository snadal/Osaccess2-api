import { Controller, Delete, Param, ParseIntPipe } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeleteExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/delete-extension-settings/delete-extension-settings.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class DeleteExtensionSettingsController {
  constructor(
    private readonly deleteExtensionSettingsUseCase: DeleteExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Delete('v1/extension-settings/:id')
  async deleteExtensionSettings(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return await this.deleteExtensionSettingsUseCase.execute(id);
  }
}
