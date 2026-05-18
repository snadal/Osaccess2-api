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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { UpdateSpaceGroupDto } from './update-space-group.dto';
import { UpdateSpaceGroupUseCase } from './update-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class UpdateSpaceGroupController {
  constructor(
    private readonly updateSpaceGroupUseCase: UpdateSpaceGroupUseCase,
  ) {}

  @Put('space-groups/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Update space group by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateSpaceGroupById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSpaceGroupDto: UpdateSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    updateSpaceGroupDto.id = id;
    return await this.updateSpaceGroupUseCase.execute(updateSpaceGroupDto);
  }
}
