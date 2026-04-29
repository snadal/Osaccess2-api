import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { SpaceGroup } from '../../entities/space-group.entity';
import { GetSpaceGroupDto } from './get-space-group.dto';
import { GetSpaceGroupUseCase } from './get-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class GetSpaceGroupController {
  constructor(private readonly getSpaceGroupUseCase: GetSpaceGroupUseCase) {}

  @Get('space-groups/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get space group by ID',
  })
  async getSpaceGroupById(
    @Param('id') id: number,
    @Query() getSpaceGroupDto: GetSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    getSpaceGroupDto.id = Number(id);
    return await this.getSpaceGroupUseCase.execute(getSpaceGroupDto);
  }
}
