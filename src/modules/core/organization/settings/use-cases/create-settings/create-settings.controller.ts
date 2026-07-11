import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Settings } from '../../entities/settings.entity';
import { CreateSettingsDto } from './create-settings.dto';
import { CreateSettingsUseCase } from './create-settings.use-case';

@SwaggerDecorator('Core - Settings')
@Controller()
export class CreateSettingsController {
  constructor(private readonly createSettingsUseCase: CreateSettingsUseCase) {}

  @Post('settings')
  @Version('1')
  @ApiOperation({
    summary: 'Create extension settings (singleton — only when none exists)',
  })
  async createSettings(
    @Body() createSettingsDto: CreateSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    return await this.createSettingsUseCase.execute(createSettingsDto);
  }
}
