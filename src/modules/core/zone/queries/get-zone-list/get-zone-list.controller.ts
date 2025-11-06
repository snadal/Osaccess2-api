import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetZoneListDto } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.dto';
import { GetZoneListUseCase } from 'src/modules/core/zone/queries/get-zone-list/get-zone-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Zones')
@Controller()
export class GetZoneListController {
  constructor(private readonly getZoneListUseCase: GetZoneListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('zones')
  @Version('1')
  @ApiOperation({
    summary: 'Get zone list',
  })
  async getZoneList(@Query() getZoneListDto: GetZoneListDto): Promise<any> {
    return await this.getZoneListUseCase.execute(getZoneListDto);
  }
}
