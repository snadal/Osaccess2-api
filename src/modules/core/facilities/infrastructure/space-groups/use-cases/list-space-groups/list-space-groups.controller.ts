import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { ListSpaceGroupsDto } from './list-space-groups.dto';
import { ListSpaceGroupsUseCase } from './list-space-groups.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class ListSpaceGroupsController {
  constructor(
    private readonly listSpaceGroupsUseCase: ListSpaceGroupsUseCase,
  ) {}

  @Get('space-groups')
  @Version('1')
  @ApiOperation({
    summary: 'List space groups',
  })
  async listSpaceGroups(
    @Query() listSpaceGroupsDto: ListSpaceGroupsDto,
  ): Promise<CommonListResponseDto<SpaceGroup>> {
    return await this.listSpaceGroupsUseCase.execute(listSpaceGroupsDto);
  }
}
