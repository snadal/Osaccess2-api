import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetGatewayDto } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.dto';
import { GetGatewayUseCase } from 'src/modules/core/gateway/queries/get-gateway/get-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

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
