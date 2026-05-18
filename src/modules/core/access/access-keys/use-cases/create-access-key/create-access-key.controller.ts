import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessKey } from '../../entities/access-key.entity';
import { CreateAccessKeyDto } from './create-access-key.dto';
import { CreateAccessKeyUseCase } from './create-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys')
@Controller()
export class CreateAccessKeyController {
  constructor(
    private readonly createAccessKeyUseCase: CreateAccessKeyUseCase,
  ) {}

  @Post('access-keys')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create a new access-key',
  })
  async createAccessKey(
    @Body() createAccessKeyDto: CreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.createAccessKeyUseCase.execute(createAccessKeyDto);
  }
}
