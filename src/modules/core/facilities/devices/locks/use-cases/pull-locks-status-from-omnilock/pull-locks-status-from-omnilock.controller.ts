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
  PullLocksStatusFromOmnilockData,
  PullLocksStatusFromOmnilockUseCase,
} from './pull-locks-status-from-omnilock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PullLocksStatusFromOmnilockController {
  constructor(
    private readonly pullLocksStatusFromOmnilockUseCase: PullLocksStatusFromOmnilockUseCase,
  ) {}

  @Post('locks/pull-status-from-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Pull all locks status from Omnilock (metadata, battery, gateway coverage cache). Removes local locks missing in Omnilock.',
  })
  @HttpCode(HttpStatus.OK)
  async pullLocksStatusFromOmnilock(): Promise<
    CommonSingleResponseDto<PullLocksStatusFromOmnilockData>
  > {
    return await this.pullLocksStatusFromOmnilockUseCase.execute();
  }
}
