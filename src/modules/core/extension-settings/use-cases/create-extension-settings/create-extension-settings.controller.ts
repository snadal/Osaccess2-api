import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { CreateExtensionSettingsDto } from './create-extension-settings.dto';
import { CreateExtensionSettingsUseCase } from './create-extension-settings.use-case';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class CreateExtensionSettingsController {
  constructor(
    private readonly createExtensionSettingsUseCase: CreateExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Post('extension-settings')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new extension settings',
  })
  async createExtensionSettings(
    @Body() createExtensionSettingsDto: CreateExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    return await this.createExtensionSettingsUseCase.execute(
      createExtensionSettingsDto,
    );
  }
}
