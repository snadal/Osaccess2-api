import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteSettingsDto } from './delete-settings.dto';
import { DeleteSettingsUseCase } from './delete-settings.use-case';

@SwaggerDecorator('Core - Settings')
@Controller()
export class DeleteSettingsController {
  constructor(
    private readonly deleteSettingsUseCase: DeleteSettingsUseCase,
  ) {}

  @Delete('settings/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete extension settings by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteSettingsById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSettingsDto: DeleteSettingsDto = { id };
    return await this.deleteSettingsUseCase.execute(
      deleteSettingsDto,
    );
  }
}
