import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import {
  OmnilockInitializeLockDto,
  OmnilockInitializeLockResponseData,
} from './omnilock-initialize-lock.dto';
import { OmnilockInitializeLockUseCase } from './omnilock-initialize-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockInitializeLockController {
  constructor(
    private readonly omnilockInitializeLockUseCase: OmnilockInitializeLockUseCase,
  ) {}

  @Post('integrations/omnilock/lock/initialize')
  @Version('1')
  async omnilockInitializeLock(
    @Body() omnilockInitializeLockDto: OmnilockInitializeLockDto,
  ): Promise<{ data: OmnilockInitializeLockResponseData }> {
    return await this.omnilockInitializeLockUseCase.execute(
      omnilockInitializeLockDto,
    );
  }
}
