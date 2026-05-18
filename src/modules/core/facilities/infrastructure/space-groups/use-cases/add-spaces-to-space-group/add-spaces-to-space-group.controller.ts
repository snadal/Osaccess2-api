import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { AddSpacesToSpaceGroupDto } from './add-spaces-to-space-group.dto';
import { AddSpacesToSpaceGroupUseCase } from './add-spaces-to-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class AddSpacesToSpaceGroupController {
  constructor(
    private readonly addSpacesToSpaceGroupUseCase: AddSpacesToSpaceGroupUseCase,
  ) {}

  @Post('space-groups/:id/spaces')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({
    summary: 'Add spaces to space group',
  })
  @HttpCode(HttpStatus.OK)
  async addSpacesToSpaceGroup(
    @Param('id', ParseIntPipe) id: number,
    @Body() addSpacesToSpaceGroupDto: AddSpacesToSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    addSpacesToSpaceGroupDto.id = id;
    return await this.addSpacesToSpaceGroupUseCase.execute(
      addSpacesToSpaceGroupDto,
    );
  }
}
