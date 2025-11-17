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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceTag } from '../../entities/space-tag.entity';
import { UpdateSpaceTagDto } from './update-space-tag.dto';
import { UpdateSpaceTagUseCase } from './update-space-tag.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class UpdateSpaceTagController {
  constructor(private readonly updateSpaceTagUseCase: UpdateSpaceTagUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('space-tags/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update space tag by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateSpaceTagById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSpaceTagDto: UpdateSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    updateSpaceTagDto.id = id;
    return await this.updateSpaceTagUseCase.execute(updateSpaceTagDto);
  }
}
