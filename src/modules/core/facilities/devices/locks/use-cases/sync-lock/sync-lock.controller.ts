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
import { SyncLockUseCase } from './sync-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class SyncLockController {
  constructor(private readonly syncLockUseCase: SyncLockUseCase) {}

  @Post('locks/:id/sync')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary: 'Sync lock data from Omnilock',
    description:
      'Retrieves the latest lock details from Omnilock and updates the local lock record with the synchronized data.',
  })
  @HttpCode(HttpStatus.OK)
  async syncLock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.syncLockUseCase.execute({ id });
  }
}
