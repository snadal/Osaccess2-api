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
import { SyncGatewayOmnilockUseCase } from './sync-gateway-omnilock.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class SyncGatewayOmnilockController {
  constructor(
    private readonly syncGatewayOmnilockUseCase: SyncGatewayOmnilockUseCase,
  ) {}

  @Post('gateways/:id/sync-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary: 'Sync one gateway Omnilock status (online + lock coverage cache)',
  })
  @HttpCode(HttpStatus.OK)
  async syncGatewayOmnilock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    return await this.syncGatewayOmnilockUseCase.execute({ id });
  }
}
