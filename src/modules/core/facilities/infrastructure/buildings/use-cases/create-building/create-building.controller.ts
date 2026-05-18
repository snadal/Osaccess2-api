import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Building } from '../../entities/building.entity';
import { CreateBuildingDto } from './create-building.dto';
import { CreateBuildingUseCase } from './create-building.use-case';

@SwaggerDecorator('Core - Buildings')
@Controller()
export class CreateBuildingController {
  constructor(private readonly createBuildingUseCase: CreateBuildingUseCase) {}

  @Post('buildings')
  @Version('1')
  @RequireRights('facilities.infrastructure.create')
  @ApiOperation({ summary: 'Create building' })
  async createBuilding(
    @Body() createBuildingDto: CreateBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    return this.createBuildingUseCase.execute(createBuildingDto);
  }
}
