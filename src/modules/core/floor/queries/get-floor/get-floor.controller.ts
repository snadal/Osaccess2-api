import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetFloorDto } from 'src/modules/core/floor/queries/get-floor/get-floor.dto';
import { GetFloorUseCase } from 'src/modules/core/floor/queries/get-floor/get-floor.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class GetFloorController {
  constructor(private readonly getFloorUseCase: GetFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/floors/name/:name')
  async getFloorByName(
    @Param('name') name: string,
    @Query() getFloorDto: GetFloorDto,
  ): Promise<any> {
    getFloorDto.name = name;
    return await this.getFloorUseCase.execute(getFloorDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/floors/:id')
  async getFloor(
    @Param('id') id: number,
    @Query() getFloorDto: GetFloorDto,
  ): Promise<any> {
    getFloorDto.id = id;
    return await this.getFloorUseCase.execute(getFloorDto);
  }
}
