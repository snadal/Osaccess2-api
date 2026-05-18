import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceTag } from '../../entities/space-tag.entity';
import { CreateSpaceTagDto } from './create-space-tag.dto';
import { CreateSpaceTagUseCase } from './create-space-tag.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class CreateSpaceTagController {
  constructor(private readonly createSpaceTagUseCase: CreateSpaceTagUseCase) {}

  @Post('space-tags')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({
    summary: 'Create a new space tag',
  })
  async createSpaceTag(
    @Body() createSpaceTagDto: CreateSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    return await this.createSpaceTagUseCase.execute(createSpaceTagDto);
  }
}
