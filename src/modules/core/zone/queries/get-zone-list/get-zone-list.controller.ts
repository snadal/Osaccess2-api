import { Controller, Get, Query } from '@nestjs/common';
import { GetZoneListDto } from './get-zone-list.dto';
import { GetZoneListUseCase } from './get-zone-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
