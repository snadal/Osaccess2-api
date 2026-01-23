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
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Key } from '../../entities/key.entity';
import { GetKeyDto } from './get-key.dto';
import { GetKeyUseCase } from './get-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class GetKeyController {
  constructor(private readonly getKeyUseCase: GetKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
