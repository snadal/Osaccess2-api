import { Body, Controller, Delete, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockDeleteLockDto,
  OmnilockDeleteLockResponseDto,
} from './omnilock-delete-lock.dto';
import { OmnilockDeleteLockUseCase } from './omnilock-delete-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockDeleteLockController {
  constructor(
    private readonly omnilockDeleteLockUseCase: OmnilockDeleteLockUseCase,
  ) {}

  @Delete('integrations/omnilock/lock/delete')
  @Version('1')
  async omnilockDeleteLock(
    @Body() omnilockDeleteLockDto: OmnilockDeleteLockDto,
  ): Promise<{ data: OmnilockDeleteLockResponseDto }> {
    return this.omnilockDeleteLockUseCase.execute(omnilockDeleteLockDto);
  }
}
