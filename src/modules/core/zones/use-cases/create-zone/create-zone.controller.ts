import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Zone } from '../../entities/zone.entity';
import { CreateZoneDto } from './create-zone.dto';
import { CreateZoneUseCase } from './create-zone.use-case';

@SwaggerDecorator('Core - Zones')
@Controller()
export class CreateZoneController {
  constructor(private readonly createZoneUseCase: CreateZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('zones')
  @Version('1')
  @ApiOperation({ summary: 'Create zone' })
  async createZone(
    @Body() createZoneDto: CreateZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    return this.createZoneUseCase.execute(createZoneDto);
  }
}
