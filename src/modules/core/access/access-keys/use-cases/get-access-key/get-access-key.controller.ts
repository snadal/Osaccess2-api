import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessKey } from '../../entities/access-key.entity';
import { GetAccessKeyDto } from './get-access-key.dto';
import { GetAccessKeyUseCase } from './get-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys')
@Controller()
export class GetAccessKeyController {
  constructor(private readonly getAccessKeyUseCase: GetAccessKeyUseCase) {}

  @Get('access-keys/type/passcode/:value')
  @Version('1')
  @ApiOperation({
    summary: 'Get access-key by type and value',
  })
  async getAccessKeyByTypeAndValue(
    @Param('value') value: string,
    @Query() getAccessKeyDto: GetAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    getAccessKeyDto.type = ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE;
    getAccessKeyDto.value = value;
    return await this.getAccessKeyUseCase.execute(getAccessKeyDto);
  }

  @Get('access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get access-key by ID',
  })
  async getAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getAccessKeyDto: GetAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    getAccessKeyDto.id = id;
    return await this.getAccessKeyUseCase.execute(getAccessKeyDto);
  }
}
