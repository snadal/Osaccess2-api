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

import { Key } from '../../entities/key.entity';
import { UpdateKeyDto } from './update-key.dto';
import { UpdateKeyUseCase } from './update-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class UpdateKeyController {
  constructor(private readonly updateKeyUseCase: UpdateKeyUseCase) {}

  @Put('keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateKeyDto: UpdateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    updateKeyDto.id = id;
    return await this.updateKeyUseCase.execute(updateKeyDto);
  }
}
