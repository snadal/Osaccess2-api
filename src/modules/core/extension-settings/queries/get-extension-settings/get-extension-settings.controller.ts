import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetExtensionSettingsDto } from 'src/modules/core/extension-settings/queries/get-extension-settings/get-extension-settings.dto';
import { GetExtensionSettingsUseCase } from 'src/modules/core/extension-settings/queries/get-extension-settings/get-extension-settings.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class GetExtensionSettingsController {
  constructor(
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/extension-settings/:id')
  async getExtensionSettingsById(
    @Param('id') id: number,
    @Query() getExtensionSettingsDto: GetExtensionSettingsDto,
  ): Promise<any> {
    getExtensionSettingsDto.id = id;
    return this.getExtensionSettingsUseCase.execute(getExtensionSettingsDto);
  }
}
