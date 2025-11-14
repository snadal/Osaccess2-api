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

import { Floor } from '../../entities/floor.entity';
import { UpdateFloorDto } from './update-floor.dto';
import { UpdateFloorUseCase } from './update-floor.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class UpdateFloorController {
  constructor(private readonly updateFloorUseCase: UpdateFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('floors/:id')
  @Version('1')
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
