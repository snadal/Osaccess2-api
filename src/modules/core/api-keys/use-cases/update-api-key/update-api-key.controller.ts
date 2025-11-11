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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { ApiKey } from '../../entities/api-keys.entity';
import { UpdateApiKeyDto } from './update-api-key.dto';
import { UpdateApiKeyUseCase } from './update-api-key.use-case';

@SwaggerDecorator('Core - ApiKeys')
@Controller()
export class UpdateApiKeyController {
  constructor(private readonly updateApiKeyUseCase: UpdateApiKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('api-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update api key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateApiKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateApiKeyDto: UpdateApiKeyDto,
  ): Promise<CommonSingleResponseDto<ApiKey>> {
    updateApiKeyDto.id = id;
    return await this.updateApiKeyUseCase.execute(updateApiKeyDto);
  }
}
