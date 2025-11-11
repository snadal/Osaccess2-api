import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { ApiKey } from '../../entities/api-keys.entity';
import { ListApiKeysDto } from './list-api-keys.dto';
import { ListApiKeysUseCase } from './list-api-keys.use-case';

@SwaggerDecorator('Core - ApiKeys')
@Controller()
export class ListApiKeysController {
  constructor(private readonly listApiKeysUseCase: ListApiKeysUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('api-keys')
  @Version('1')
  @ApiOperation({
    summary: 'Get api key list',
  })
  async listApiKeys(
    @Query() listApiKeysDto: ListApiKeysDto,
  ): Promise<CommonListResponseDto<ApiKey>> {
    return this.listApiKeysUseCase.execute(listApiKeysDto);
  }
}
