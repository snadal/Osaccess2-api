import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { RemoveSpacesFromSpaceGroupDto } from './remove-spaces-from-space-group.dto';
import { RemoveSpacesFromSpaceGroupUseCase } from './remove-spaces-from-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class RemoveSpacesFromSpaceGroupController {
  constructor(
    private readonly removeSpacesFromSpaceGroupUseCase: RemoveSpacesFromSpaceGroupUseCase,
  ) {}

  @Delete('space-groups/:id/spaces')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Remove spaces from space group',
  })
  @HttpCode(HttpStatus.OK)
  async removeSpacesFromSpaceGroup(
    @Param('id', ParseIntPipe) id: number,
    @Body() removeSpacesFromSpaceGroupDto: RemoveSpacesFromSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    removeSpacesFromSpaceGroupDto.id = id;
    return await this.removeSpacesFromSpaceGroupUseCase.execute(
      removeSpacesFromSpaceGroupDto,
    );
  }
}
