import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Settings } from '../../entities/settings.entity';
import { ListSettingsDto } from './list-settings.dto';
import { ListSettingsUseCase } from './list-settings.use-case';

@SwaggerDecorator('Core - Settings')
@Controller()
export class ListSettingsController {
  constructor(private readonly listSettingsUseCase: ListSettingsUseCase) {}

  @Get('settings')
  @Version('1')
  @RequireRights('organization.tenant.read')
  @ApiOperation({
    summary: 'List extension settings',
  })
  async listSettings(
    @Query() listSettingsDto: ListSettingsDto,
  ): Promise<CommonListResponseDto<Settings>> {
    return await this.listSettingsUseCase.execute(listSettingsDto);
  }
}
