import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Zone } from '../../entities/zone.entity';
import { ListZonesDto } from './list-zones.dto';
import { ListZonesUseCase } from './list-zones.use-case';

@SwaggerDecorator('Core - Zones')
@Controller()
export class ListZonesController {
  constructor(private readonly listZonesUseCase: ListZonesUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('zones')
  @Version('1')
  @ApiOperation({
    summary: 'Get zone list',
  })
  async listZones(
    @Query() listZonesDto: ListZonesDto,
  ): Promise<CommonListResponseDto<Zone>> {
    return await this.listZonesUseCase.execute(listZonesDto);
  }
}
