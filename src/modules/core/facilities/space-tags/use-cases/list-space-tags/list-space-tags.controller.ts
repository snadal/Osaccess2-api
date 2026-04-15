import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { SpaceTag } from '../../entities/space-tag.entity';
import { ListSpaceTagsDto } from './list-space-tags.dto';
import { ListSpaceTagsUseCase } from './list-space-tags.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class ListSpaceTagsController {
  constructor(private readonly listSpaceTagsUseCase: ListSpaceTagsUseCase) {}

  @Get('space-tags')
  @Version('1')
  @ApiOperation({
    summary: 'List space tags',
  })
  async listSpaceTags(
    @Query() listSpaceTagsDto: ListSpaceTagsDto,
  ): Promise<CommonListResponseDto<SpaceTag>> {
    return await this.listSpaceTagsUseCase.execute(listSpaceTagsDto);
  }
}
