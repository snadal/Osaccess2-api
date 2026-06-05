import { Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import {
  PullGatewaysData,
  PullGatewaysUseCase,
} from './pull-gateways.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PullGatewaysController {
  constructor(private readonly pullGatewaysUseCase: PullGatewaysUseCase) {}

  @Post('gateways/pull-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Import gateway catalog from Omnilock (create/update/delete in core) then sync Omnilock status cache for all gateways',
  })
  async pullGateways(): Promise<CommonSingleResponseDto<PullGatewaysData>> {
    return await this.pullGatewaysUseCase.execute();
  }
}
