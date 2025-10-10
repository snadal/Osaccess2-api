import {
  Body,
  Controller,
  Param,
  Put,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PutExtensionSettingsUseCase } from './put-extension-settings.use-case';
import { PutExtensionSettingsDto } from './put-extension-settings.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
