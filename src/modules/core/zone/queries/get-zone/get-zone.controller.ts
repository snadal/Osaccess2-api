import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetZoneDto } from 'src/modules/core/zone/queries/get-zone/get-zone.dto';
import { GetZoneUseCase } from 'src/modules/core/zone/queries/get-zone/get-zone.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class GetZoneController {
  constructor(private readonly getZoneUseCase: GetZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/zones/:id')
  async getZone(
    @Param('id') id: number,
    @Query() getZoneDto: GetZoneDto,
  ): Promise<any> {
    getZoneDto.id = id;
    return await this.getZoneUseCase.execute(getZoneDto);
  }
}
