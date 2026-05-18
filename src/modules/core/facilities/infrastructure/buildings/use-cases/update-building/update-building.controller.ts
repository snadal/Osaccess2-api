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

import { Building } from '../../entities/building.entity';
import { UpdateBuildingDto } from './update-building.dto';
import { UpdateBuildingUseCase } from './update-building.use-case';

@SwaggerDecorator('Core - Buildings')
@Controller()
export class UpdateBuildingController {
  constructor(private readonly updateBuildingUseCase: UpdateBuildingUseCase) {}

  @Put('buildings/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Update building by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateBuildingById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBuildingDto: UpdateBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    updateBuildingDto.id = id;
    return await this.updateBuildingUseCase.execute(updateBuildingDto);
  }
}
