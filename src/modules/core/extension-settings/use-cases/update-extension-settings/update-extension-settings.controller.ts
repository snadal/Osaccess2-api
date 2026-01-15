import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { UpdateExtensionSettingsDto } from './update-extension-settings.dto';
import { UpdateExtensionSettingsUseCase } from './update-extension-settings.use-case';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class UpdateExtensionSettingsController {
  constructor(
    private readonly updateExtensionSettingsUseCase: UpdateExtensionSettingsUseCase,
  ) {}

  @Put('extension-settings/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update extension settings by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateExtensionSettingsById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateExtensionSettingsDto: UpdateExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    updateExtensionSettingsDto.id = id;
    return await this.updateExtensionSettingsUseCase.execute(
      updateExtensionSettingsDto,
    );
  }
}
