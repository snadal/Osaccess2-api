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

import { Zone } from '../../entities/zone.entity';
import { UpdateZoneDto } from './update-zone.dto';
import { UpdateZoneUseCase } from './update-zone.use-case';

@SwaggerDecorator('Core - Zones')
@Controller()
export class UpdateZoneController {
  constructor(private readonly updateZoneUseCase: UpdateZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('zones/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update zone by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateZoneById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateZoneDto: UpdateZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    updateZoneDto.id = id;
    return await this.updateZoneUseCase.execute(updateZoneDto);
  }
}
