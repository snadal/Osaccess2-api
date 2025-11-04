import { Body, Controller, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { PutOmnilockLockTransferResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockLockTransferDto } from './put-omnilock-lock-transfer.dto';
import { PutOmnilockLockTransferUseCase } from './put-omnilock-lock-transfer.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class PutOmnilockLockTransferController {
  constructor(
    private readonly putOmnilockLockTransferUseCase: PutOmnilockLockTransferUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/integrations/omnilock/lock/transfer')
  async putOmnilockLockTransfer(
    @Body() putOmnilockLockTransferDto: PutOmnilockLockTransferDto,
  ): Promise<{ data: PutOmnilockLockTransferResponseData }> {
    return await this.putOmnilockLockTransferUseCase.execute(
      putOmnilockLockTransferDto,
    );
  }
}
