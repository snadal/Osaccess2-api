import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceTag } from '../../entities/space-tag.entity';
import { GetSpaceTagDto } from './get-space-tag.dto';
import { GetSpaceTagUseCase } from './get-space-tag.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class GetSpaceTagController {
  constructor(private readonly getSpaceTagUseCase: GetSpaceTagUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('space-tags/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get space tag by ID',
  })
  async getSpaceTagById(
    @Param('id') id: number,
    @Query() getSpaceTagDto: GetSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    getSpaceTagDto.id = Number(id);
    return await this.getSpaceTagUseCase.execute(getSpaceTagDto);
  }
}
