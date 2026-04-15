import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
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
