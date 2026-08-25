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

import { Gateway } from '../../entities/gateway.entity';
import { PullGatewayStatusFromOmnilockUseCase } from './pull-gateway-status-from-omnilock.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PullGatewayStatusFromOmnilockController {
  constructor(
    private readonly pullGatewayStatusFromOmnilockUseCase: PullGatewayStatusFromOmnilockUseCase,
  ) {}

  @Post('gateways/:id/pull-status-from-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Pull one gateway status from Omnilock (online + lock coverage cache)',
  })
  @HttpCode(HttpStatus.OK)
  async pullGatewayStatusFromOmnilock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    return await this.pullGatewayStatusFromOmnilockUseCase.execute({ id });
  }
}
