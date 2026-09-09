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
  PullGatewaysStatusFromOmnilockData,
  PullGatewaysStatusFromOmnilockUseCase,
} from './pull-gateways-status-from-omnilock.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PullGatewaysStatusFromOmnilockController {
  constructor(
    private readonly pullGatewaysStatusFromOmnilockUseCase: PullGatewaysStatusFromOmnilockUseCase,
  ) {}

  @Post('gateways/pull-status-from-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Pull Omnilock status cache for all gateways (online + lock coverage; no catalog import)',
  })
  @HttpCode(HttpStatus.OK)
  async pullGatewaysStatusFromOmnilock(): Promise<
    CommonSingleResponseDto<PullGatewaysStatusFromOmnilockData>
  > {
    return await this.pullGatewaysStatusFromOmnilockUseCase.execute();
  }
}
