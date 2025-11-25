import { Body, Controller, Put, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
  @Put('integrations/omnilock/gateway/transfer')
  @Version('1')
  async putOmnilockGatewayTransfer(
    @Body() putOmnilockGatewayTransferDto: PutOmnilockGatewayTransferDto,
  ): Promise<{ data: PutOmnilockGatewayTransferResponseData }> {
    return await this.putOmnilockGatewayTransferUseCase.execute(
      putOmnilockGatewayTransferDto,
    );
  }
}
