import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Floor } from '../../entities/floor.entity';
import { GetFloorDto } from './get-floor.dto';
import { GetFloorUseCase } from './get-floor.use-case';

@SwaggerDecorator('Core - Floors')
@Controller()
export class GetFloorController {
  constructor(private readonly getFloorUseCase: GetFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('floors/name/:name')
  @Version('1')
  @ApiOperation({
    summary: 'Get floor by name',
  })
  async getFloorByName(
    @Param('name') name: string,
    @Query() getFloorDto: GetFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    getFloorDto.name = name;
    return await this.getFloorUseCase.execute(getFloorDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('floors/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get floor by ID',
  })
  async getFloorById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getFloorDto: GetFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    getFloorDto.id = id;
    return await this.getFloorUseCase.execute(getFloorDto);
  }
}
