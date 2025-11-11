import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ApiKey } from '../../entities/api-keys.entity';
import { GetApiKeyDto } from './get-api-key.dto';
import { GetApiKeyUseCase } from './get-api-key.use-case';

@SwaggerDecorator('Core - ApiKeys')
@Controller()
export class GetApiKeyController {
  constructor(private readonly getApiKeyUseCase: GetApiKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('api-keys/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get api key by ID' })
  async getApiKeyById(
    @Param('id') id: number,
    @Query() getApiKeyDto: GetApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    getApiKeyDto.id = Number(id);
    return await this.getApiKeyUseCase.execute(getApiKeyDto);
  }
}
