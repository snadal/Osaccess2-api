import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetGatewayDto } from './get-gateway.dto';
import { GetGatewayUseCase } from './get-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class GetGatewayController {
  constructor(private readonly getGatewayUseCase: GetGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/gateways/:id')
  async getGatewayById(
    @Param('id') id: number,
    @Query() getGatewayDto: GetGatewayDto,
  ): Promise<any> {
    getGatewayDto.id = id;
    return await this.getGatewayUseCase.execute(getGatewayDto);
  }
}
