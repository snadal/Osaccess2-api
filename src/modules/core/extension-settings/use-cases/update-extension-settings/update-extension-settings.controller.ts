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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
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
