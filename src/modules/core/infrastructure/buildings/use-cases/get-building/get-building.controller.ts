import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Building } from '../../entities/building.entity';
import { GetBuildingDto } from './get-building.dto';
import { GetBuildingUseCase } from './get-building.use-case';

@SwaggerDecorator('Core - Buildings')
@Controller()
export class GetBuildingController {
  constructor(private readonly getBuildingUseCase: GetBuildingUseCase) {}

  @Get('buildings/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get building by ID' })
  async getBuildingById(
    @Param('id') id: number,
    @Query() getBuildingDto: GetBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    getBuildingDto.id = Number(id);
    return await this.getBuildingUseCase.execute(getBuildingDto);
  }
}
