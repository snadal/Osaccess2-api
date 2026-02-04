import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Key } from '../../entities/key.entity';
import { GetKeyDto } from './get-key.dto';
import { GetKeyUseCase } from './get-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class GetKeyController {
  constructor(private readonly getKeyUseCase: GetKeyUseCase) {}

  @Get('keys/type/passcode/:value')
  @Version('1')
  @ApiOperation({
    summary: 'Get key by type and value',
  })
  async getKeyByTypeAndValue(
    @Param('value') value: string,
    @Query() getKeyDto: GetKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    getKeyDto.type = METHOD_ENTITY_TYPE_ENUM.PIN_CODE;
    getKeyDto.value = value;
    return await this.getKeyUseCase.execute(getKeyDto);
  }

  @Get('keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get key by ID',
  })
  async getKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getKeyDto: GetKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    getKeyDto.id = id;
    return await this.getKeyUseCase.execute(getKeyDto);
  }
}
