import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ApiKey } from '../../entities/api-keys.entity';
import { CreateApiKeyDto } from './create-api-key.dto';
import { CreateApiKeyUseCase } from './create-api-key.use-case';

@SwaggerDecorator('Core - ApiKeys')
@Controller()
export class CreateApiKeyController {
  constructor(private readonly createApiKeyUseCase: CreateApiKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('api-keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create api key',
  })
  async createApiKey(
    @Body() createApiKeyDto: CreateApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    return await this.createApiKeyUseCase.execute(createApiKeyDto);
  }
}
