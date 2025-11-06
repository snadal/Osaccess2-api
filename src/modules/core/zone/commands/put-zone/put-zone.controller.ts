import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PutZoneDto } from 'src/modules/core/zone/commands/put-zone/put-zone.dto';
import { PutZoneUseCase } from 'src/modules/core/zone/commands/put-zone/put-zone.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class PutZoneController {
  constructor(private readonly putZoneUseCase: PutZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('zones/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update zone by id',
  })
  async putZoneById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putZoneDto: PutZoneDto,
  ): Promise<any> {
    putZoneDto.id = id;
    return await this.putZoneUseCase.execute(putZoneDto);
  }
}
