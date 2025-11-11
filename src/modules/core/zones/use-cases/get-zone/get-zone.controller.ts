import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Zone } from '../../entities/zone.entity';
import { GetZoneDto } from './get-zone.dto';
import { GetZoneUseCase } from './get-zone.use-case';

@SwaggerDecorator('Core - Zones')
@Controller()
export class GetZoneController {
  constructor(private readonly getZoneUseCase: GetZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('zones/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get zone by ID' })
  async getZoneById(
    @Param('id') id: number,
    @Query() getZoneDto: GetZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    getZoneDto.id = Number(id);
    return await this.getZoneUseCase.execute(getZoneDto);
  }
}
