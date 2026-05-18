import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { CreateSpaceGroupDto } from './create-space-group.dto';
import { CreateSpaceGroupUseCase } from './create-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class CreateSpaceGroupController {
  constructor(
    private readonly createSpaceGroupUseCase: CreateSpaceGroupUseCase,
  ) {}

  @Post('space-groups')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({
    summary: 'Create a new space group',
  })
  async createSpaceGroup(
    @Body() createSpaceGroupDto: CreateSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    return await this.createSpaceGroupUseCase.execute(createSpaceGroupDto);
  }
}
