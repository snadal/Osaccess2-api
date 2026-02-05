import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import {
  OmnilockUnlockLockDto,
  OmnilockUnlockLockResponseData,
} from './omnilock-unlock-lock.dto';
import { OmnilockUnlockLockUseCase } from './omnilock-unlock-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockUnlockLockController {
  constructor(
    private readonly omnilockUnlockLockUseCase: OmnilockUnlockLockUseCase,
  ) {}

  @Put('integrations/omnilock/lock/unlock')
  @Version('1')
  async omnilockUnlockLock(
    @Body() omnilockUnlockLockDto: OmnilockUnlockLockDto,
  ): Promise<{ data: OmnilockUnlockLockResponseData }> {
    return await this.omnilockUnlockLockUseCase.execute(omnilockUnlockLockDto);
  }
}
