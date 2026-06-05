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
  SyncLocksOmnilockData,
  SyncLocksOmnilockUseCase,
} from './sync-locks-omnilock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class SyncLocksOmnilockController {
  constructor(
    private readonly syncLocksOmnilockUseCase: SyncLocksOmnilockUseCase,
  ) {}

  @Post('locks/sync-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Sync all locks from Omnilock (metadata, battery, gateway coverage cache)',
  })
  @HttpCode(HttpStatus.OK)
  async syncLocksOmnilock(): Promise<
    CommonSingleResponseDto<SyncLocksOmnilockData>
  > {
    return await this.syncLocksOmnilockUseCase.execute();
  }
}
