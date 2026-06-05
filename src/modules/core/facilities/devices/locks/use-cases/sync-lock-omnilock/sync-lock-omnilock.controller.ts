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

import { Lock } from '../../entities/lock.entity';
import { SyncLockOmnilockUseCase } from './sync-lock-omnilock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class SyncLockOmnilockController {
  constructor(
    private readonly syncLockOmnilockUseCase: SyncLockOmnilockUseCase,
  ) {}

  @Post('locks/:id/sync-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Sync one lock from Omnilock (metadata, battery, gateway coverage cache)',
  })
  @HttpCode(HttpStatus.OK)
  async syncLockOmnilock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.syncLockOmnilockUseCase.execute({ id });
  }
}
