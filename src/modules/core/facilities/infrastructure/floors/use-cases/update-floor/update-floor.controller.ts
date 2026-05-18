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

import { Floor } from '../../entities/floor.entity';
import { UpdateFloorDto } from './update-floor.dto';
import { UpdateFloorUseCase } from './update-floor.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class UpdateFloorController {
  constructor(private readonly updateFloorUseCase: UpdateFloorUseCase) {}

  @Put('floors/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Update floor by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateFloorById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFloorDto: UpdateFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    updateFloorDto.id = id;
    return await this.updateFloorUseCase.execute(updateFloorDto);
  }
}
