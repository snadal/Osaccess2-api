import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockGatewayListDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayListUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';

import { GetOmnilockGatewayListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListController {
  constructor(
    private readonly getOmnilockGatewayListUseCase: GetOmnilockGatewayListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/gateway/list')
  async getGatewayList(
    @Query() getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<{ data: GetOmnilockGatewayListResponseData }> {
    return this.getOmnilockGatewayListUseCase.execute(
      getOmnilockGatewayListDto,
    );
  }
}
