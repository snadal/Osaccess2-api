import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { PutOmnilockGatewayTransferResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockGatewayTransferDto } from './put-omnilock-gateway-transfer.dto';
import { PutOmnilockGatewayTransferUseCase } from './put-omnilock-gateway-transfer.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class PutOmnilockGatewayTransferController {
  constructor(
    private readonly putOmnilockGatewayTransferUseCase: PutOmnilockGatewayTransferUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/gateway/transfer')
  async putOmnilockGatewayTransfer(
    @Body() putOmnilockGatewayTransferDto: PutOmnilockGatewayTransferDto,
  ): Promise<{ data: PutOmnilockGatewayTransferResponseData }> {
    return await this.putOmnilockGatewayTransferUseCase.execute(
      putOmnilockGatewayTransferDto,
    );
  }
}
