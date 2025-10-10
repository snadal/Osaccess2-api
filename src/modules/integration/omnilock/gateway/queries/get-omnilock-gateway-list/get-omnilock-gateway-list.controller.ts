import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockGatewayListDto } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayListUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';

@SwaggerDecorator('Service - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListController {
  constructor(
    private readonly getOmnilockGatewayListUseCase: GetOmnilockGatewayListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/gateway/list')
  async getGatewayList(
    @Query() getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<any> {
    return this.getOmnilockGatewayListUseCase.execute(
      getOmnilockGatewayListDto,
    );
  }
}
