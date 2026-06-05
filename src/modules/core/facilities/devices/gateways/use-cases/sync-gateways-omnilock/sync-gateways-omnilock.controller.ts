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
  SyncGatewaysOmnilockData,
  SyncGatewaysOmnilockUseCase,
} from './sync-gateways-omnilock.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class SyncGatewaysOmnilockController {
  constructor(
    private readonly syncGatewaysOmnilockUseCase: SyncGatewaysOmnilockUseCase,
  ) {}

  @Post('gateways/sync-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Sync Omnilock status cache for all gateways (online + lock coverage; no catalog import)',
  })
  @HttpCode(HttpStatus.OK)
  async syncGatewaysOmnilock(): Promise<
    CommonSingleResponseDto<SyncGatewaysOmnilockData>
  > {
    return await this.syncGatewaysOmnilockUseCase.execute();
  }
}
