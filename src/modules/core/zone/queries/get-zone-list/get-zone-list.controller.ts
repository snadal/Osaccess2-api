import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetZoneListDto } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.dto';
import { GetZoneListUseCase } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class GetZoneListController {
  constructor(private readonly getZoneListUseCase: GetZoneListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/zones')
  async getZoneList(@Query() getZoneListDto: GetZoneListDto): Promise<any> {
    return await this.getZoneListUseCase.execute(getZoneListDto);
  }
}
