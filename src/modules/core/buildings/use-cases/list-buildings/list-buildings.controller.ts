import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Building } from '../../entities/building.entity';
import { ListBuildingsDto } from './list-buildings.dto';
import { ListBuildingsUseCase } from './list-buildings.use-case';

@SwaggerDecorator('Core - Buildings')
@Controller()
export class ListBuildingsController {
  constructor(private readonly listBuildingsUseCase: ListBuildingsUseCase) {}

  @Get('buildings')
  @Version('1')
  @ApiOperation({
    summary: 'Get building list',
  })
  async listBuildings(
    @Query() listBuildingsDto: ListBuildingsDto,
  ): Promise<CommonListResponseDto<Building>> {
    return await this.listBuildingsUseCase.execute(listBuildingsDto);
  }
}
