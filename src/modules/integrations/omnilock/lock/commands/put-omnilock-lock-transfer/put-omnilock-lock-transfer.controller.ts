import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PutOmnilockLockTransferResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockLockTransferDto } from './put-omnilock-lock-transfer.dto';
import { PutOmnilockLockTransferUseCase } from './put-omnilock-lock-transfer.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PutOmnilockLockTransferController {
  constructor(
    private readonly putOmnilockLockTransferUseCase: PutOmnilockLockTransferUseCase,
  ) {}

  @Put('integrations/omnilock/lock/transfer')
  @Version('1')
  async putOmnilockLockTransfer(
    @Body() putOmnilockLockTransferDto: PutOmnilockLockTransferDto,
  ): Promise<{ data: PutOmnilockLockTransferResponseData }> {
    return await this.putOmnilockLockTransferUseCase.execute(
      putOmnilockLockTransferDto,
    );
  }
}
