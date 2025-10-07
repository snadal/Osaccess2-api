import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetFloorListUseCase } from './get-floor-list.use-case';
import { GetFloorListDto } from './get-floor-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class GetFloorListController {
  constructor(private readonly getFloorListUseCase: GetFloorListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/floors')
  async getFloorList(@Query() getFloorListDto: GetFloorListDto) {
    return await this.getFloorListUseCase.execute(getFloorListDto);
  }
}
