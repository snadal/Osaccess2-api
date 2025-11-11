import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Key } from '../../entities/key.entity';
import { CreateKeyDto } from './create-key.dto';
import { CreateKeyUseCase } from './create-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class CreateKeyController {
  constructor(private readonly createKeyUseCase: CreateKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new key',
  })
  async createKey(
    @Body() createKeyDto: CreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    return await this.createKeyUseCase.execute(createKeyDto);
  }
}
