import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Key } from '../../entities/key.entity';
import { CreateKeyDto } from './create-key.dto';
import { CreateKeyUseCase } from './create-key.use-case';

@SwaggerDecorator('Core - Keys')
@Controller()
export class CreateKeyController {
  constructor(private readonly createKeyUseCase: CreateKeyUseCase) {}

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
