import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockGatewayListDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayListUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListController {
  constructor(
    private readonly getOmnilockGatewayListUseCase: GetOmnilockGatewayListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/gateway/list')
  @Version('1')
  async getGatewayList(
    @Query() getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<{ data: GetOmnilockGatewayListResponseData }> {
    return this.getOmnilockGatewayListUseCase.execute(
      getOmnilockGatewayListDto,
    );
  }
}
