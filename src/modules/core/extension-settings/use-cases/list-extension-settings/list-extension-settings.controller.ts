import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { ExtensionSettings } from '../../entities/extension-settings.entity';
import { ListExtensionSettingsDto } from './list-extension-settings.dto';
import { ListExtensionSettingsUseCase } from './list-extension-settings.use-case';

@SwaggerDecorator('Core - Extension Settings')
@Controller()
export class ListExtensionSettingsController {
  constructor(
    private readonly listExtensionSettingsUseCase: ListExtensionSettingsUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('extension-settings')
  @Version('1')
  @ApiOperation({
    summary: 'List extension settings',
  })
  async listExtensionSettings(
    @Query() listExtensionSettingsDto: ListExtensionSettingsDto,
  ): Promise<CommonListResponseDto<ExtensionSettings>> {
    return await this.listExtensionSettingsUseCase.execute(
      listExtensionSettingsDto,
    );
  }
}
