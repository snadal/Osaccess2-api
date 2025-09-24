import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetZoneDto } from './get-zone.dto';
import { GetZoneUseCase } from './get-zone.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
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
