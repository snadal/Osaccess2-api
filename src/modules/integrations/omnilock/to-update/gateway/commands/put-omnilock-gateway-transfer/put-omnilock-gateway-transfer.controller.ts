import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PutOmnilockGatewayTransferResponseData } from '../../../shared/omnilock-build-response';
import { PutOmnilockGatewayTransferDto } from './put-omnilock-gateway-transfer.dto';
import { PutOmnilockGatewayTransferUseCase } from './put-omnilock-gateway-transfer.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class PutOmnilockGatewayTransferController {
  constructor(
    private readonly putOmnilockGatewayTransferUseCase: PutOmnilockGatewayTransferUseCase,
  ) {}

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
