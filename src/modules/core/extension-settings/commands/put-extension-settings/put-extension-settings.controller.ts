import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutExtensionSettingsDto } from 'src/modules/core/extension-settings/commands/put-extension-settings/put-extension-settings.dto';
import { PutExtensionSettingsUseCase } from 'src/modules/core/extension-settings/commands/put-extension-settings/put-extension-settings.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class PutExtensionSettingsController {
  constructor(
    private readonly putExtensionSettingsUseCase: PutExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Put('v1/extension-settings/:id')
  @HttpCode(HttpStatus.OK)
  async putExtensionSettingsById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putExtensionSettingsDto: PutExtensionSettingsDto,
  ): Promise<any> {
    putExtensionSettingsDto.id = id;
    return await this.putExtensionSettingsUseCase.execute(
      putExtensionSettingsDto,
    );
  }
}
