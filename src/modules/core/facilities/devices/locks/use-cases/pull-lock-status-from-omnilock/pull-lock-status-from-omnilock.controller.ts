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
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  PullLockStatusFromOmnilockData,
  PullLockStatusFromOmnilockUseCase,
} from './pull-lock-status-from-omnilock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PullLockStatusFromOmnilockController {
  constructor(
    private readonly pullLockStatusFromOmnilockUseCase: PullLockStatusFromOmnilockUseCase,
  ) {}

  @Post('locks/:id/pull-status-from-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Pull one lock status from Omnilock (metadata, battery, gateway coverage cache). Removes local lock if missing in Omnilock.',
  })
  @HttpCode(HttpStatus.OK)
  async pullLockStatusFromOmnilock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<PullLockStatusFromOmnilockData>> {
    return await this.pullLockStatusFromOmnilockUseCase.execute({ id });
  }
}
