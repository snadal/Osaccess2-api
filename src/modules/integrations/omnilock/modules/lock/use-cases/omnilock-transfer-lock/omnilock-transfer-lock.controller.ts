import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { PutOmnilockLockTransferResponseData } from 'src/modules/integrations/omnilock/shared/omnilock-build-response';
import { OmnilockTransferLockDto } from './omnilock-transfer-lock.dto';
import { OmnilockTransferLockUseCase } from './omnilock-transfer-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockTransferLockController {
  constructor(
    private readonly omnilockTransferLockUseCase: OmnilockTransferLockUseCase,
  ) {}

  @Put('integrations/omnilock/lock/transfer')
  @Version('1')
  async omnilockTransferLock(
    @Body() omnilockTransferLockDto: OmnilockTransferLockDto,
  ): Promise<{ data: PutOmnilockLockTransferResponseData }> {
    return await this.omnilockTransferLockUseCase.execute(
      omnilockTransferLockDto,
    );
  }
}
