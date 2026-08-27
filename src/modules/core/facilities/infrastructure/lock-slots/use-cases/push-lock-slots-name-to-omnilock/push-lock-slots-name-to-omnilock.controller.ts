import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  PushLockSlotsNameToOmnilockData,
  PushLockSlotsNameToOmnilockUseCase,
} from './push-lock-slots-name-to-omnilock.use-case';

@SwaggerDecorator('Core - Lock Slots')
@Controller()
export class PushLockSlotsNameToOmnilockController {
  constructor(
    private readonly pushLockSlotsNameToOmnilockUseCase: PushLockSlotsNameToOmnilockUseCase,
  ) {}

  @Post('lock-slots/push-name-to-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Push all lock slot names to Omnilock lock alias and OS Access lock.alias',
  })
  @HttpCode(HttpStatus.OK)
  async pushLockSlotsNameToOmnilock(): Promise<
    CommonSingleResponseDto<PushLockSlotsNameToOmnilockData>
  > {
    return await this.pushLockSlotsNameToOmnilockUseCase.execute();
  }
}
