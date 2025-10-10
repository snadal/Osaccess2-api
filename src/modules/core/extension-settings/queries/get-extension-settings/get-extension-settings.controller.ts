import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetExtensionSettingsDto } from './get-extension-settings.dto';
import { GetExtensionSettingsUseCase } from './get-extension-settings.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
