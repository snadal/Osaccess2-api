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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Settings } from '../../entities/settings.entity';
import { UpdateSettingsDto } from './update-settings.dto';
import { UpdateSettingsUseCase } from './update-settings.use-case';

@SwaggerDecorator('Core - Settings')
@Controller()
export class UpdateSettingsController {
  constructor(private readonly updateSettingsUseCase: UpdateSettingsUseCase) {}

  @Put('settings/:id')
  @Version('1')
  @RequireRights('organization.tenant.update')
  @ApiOperation({
    summary: 'Update extension settings by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateSettingsById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSettingsDto: UpdateSettingsDto,
  ): Promise<CommonSingleResponseDto<Settings>> {
    updateSettingsDto.id = id;
    return await this.updateSettingsUseCase.execute(updateSettingsDto);
  }
}
