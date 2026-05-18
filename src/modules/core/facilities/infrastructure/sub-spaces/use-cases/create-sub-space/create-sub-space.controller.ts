import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SubSpace } from '../../entities/sub-space.entity';
import { CreateSubSpaceDto } from './create-sub-space.dto';
import { CreateSubSpaceUseCase } from './create-sub-space.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class CreateSubSpaceController {
  constructor(private readonly createSubSpaceUseCase: CreateSubSpaceUseCase) {}

  @Post('sub-spaces')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({
    summary: 'Create a new sub-space',
  })
  async createSubSpace(
    @Body() createSubSpaceDto: CreateSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    return await this.createSubSpaceUseCase.execute(createSubSpaceDto);
  }
}
