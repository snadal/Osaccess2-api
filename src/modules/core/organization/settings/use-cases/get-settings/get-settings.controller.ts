import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Settings } from '../../entities/settings.entity';
import { GetSettingsDto } from './get-settings.dto';
import { GetSettingsUseCase } from './get-settings.use-case';

@SwaggerDecorator('Core - Settings')
@Controller()
export class GetSettingsController {
  constructor(
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  @Get('settings/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get extension settings by ID',
  })
  async getSettingsById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getSettingsDto: GetSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    getSettingsDto.id = Number(id);
    return await this.getSettingsUseCase.execute(
      getSettingsDto,
    );
  }
}
