import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  PushLockSlotNameToOmnilockData,
  PushLockSlotNameToOmnilockUseCase,
} from './push-lock-slot-name-to-omnilock.use-case';

@SwaggerDecorator('Core - Lock Slots')
@Controller()
export class PushLockSlotNameToOmnilockController {
  constructor(
    private readonly pushLockSlotNameToOmnilockUseCase: PushLockSlotNameToOmnilockUseCase,
  ) {}

  @Post('lock-slots/:id/push-name-to-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Push lock slot name to Omnilock lock alias and OS Access lock.alias',
  })
  @HttpCode(HttpStatus.OK)
  async pushLockSlotNameToOmnilock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ data: PushLockSlotNameToOmnilockData }> {
    return await this.pushLockSlotNameToOmnilockUseCase.execute({ id });
  }
}
