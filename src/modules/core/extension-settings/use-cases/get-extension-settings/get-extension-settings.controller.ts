import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { GetExtensionSettingsDto } from './get-extension-settings.dto';
import { GetExtensionSettingsUseCase } from './get-extension-settings.use-case';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class GetExtensionSettingsController {
  constructor(
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('extension-settings/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get extension settings by ID',
  })
  async getExtensionSettingsById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getExtensionSettingsDto: GetExtensionSettingsDto,
  ): Promise<CommonSingleResponseDto<ExtensionSettings>> {
    getExtensionSettingsDto.id = Number(id);
    return await this.getExtensionSettingsUseCase.execute(
      getExtensionSettingsDto,
    );
  }
}
