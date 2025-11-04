import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetFloorListDto } from 'src/modules/core/floor/queries/get-floor-list/get-floor-list.dto';
import { GetFloorListUseCase } from 'src/modules/core/floor/queries/get-floor-list/get-floor-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class GetFloorListController {
  constructor(private readonly getFloorListUseCase: GetFloorListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/floors')
  async getFloorList(@Query() getFloorListDto: GetFloorListDto): Promise<any> {
    return await this.getFloorListUseCase.execute(getFloorListDto);
  }
}
