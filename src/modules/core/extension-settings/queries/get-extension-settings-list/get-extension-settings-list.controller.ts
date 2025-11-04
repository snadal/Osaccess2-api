import { Controller, Get } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetExtensionSettingsListUseCase } from 'src/modules/core/extension-settings/queries/get-extension-settings-list/get-extension-settings-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class GetExtensionSettingsListController {
  constructor(
    private readonly getExtensionSettingsListUseCase: GetExtensionSettingsListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/extension-settings')
  async getExtensionSettingsList(): Promise<any> {
    return await this.getExtensionSettingsListUseCase.execute();
  }
}
