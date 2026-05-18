import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Space } from '../../entities/space.entity';
import { CreateSpaceDto } from './create-space.dto';
import { CreateSpaceUseCase } from './create-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class CreateSpaceController {
  constructor(private readonly createSpaceUseCase: CreateSpaceUseCase) {}

  @Post('spaces')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({
    summary: 'Create space',
  })
  async createSpace(
    @Body() createSpaceDto: CreateSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    return await this.createSpaceUseCase.execute(createSpaceDto);
  }
}
