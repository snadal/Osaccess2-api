import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  ReconcileLocksWithOmnilockData,
  ReconcileLocksWithOmnilockDto,
} from './reconcile-locks-with-omnilock.dto';
import { ReconcileLocksWithOmnilockUseCase } from './reconcile-locks-with-omnilock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class ReconcileLocksWithOmnilockController {
  constructor(
    private readonly reconcileLocksWithOmnilockUseCase: ReconcileLocksWithOmnilockUseCase,
  ) {}

  @Post('locks/reconcile-with-omnilock')
  @Version('1')
  @RequireRights('facilities.devices.sync')
  @ApiOperation({
    summary:
      'Reconcile local locks with Omnilock (soft-delete + unlink zombies missing remotely)',
    description:
      'Compares active OSA2 locks that have externalId against Omnilock lock/list. ' +
      'Locks present locally but absent in Omnilock are soft-deleted and unlinked from lock slots ' +
      '(unless dryRun=true). Does not fail hard when Omnilock is unreachable — returns skipped=true.',
  })
  @HttpCode(HttpStatus.OK)
  async reconcileLocksWithOmnilock(
    @Query() dto: ReconcileLocksWithOmnilockDto,
  ): Promise<CommonSingleResponseDto<ReconcileLocksWithOmnilockData>> {
    return await this.reconcileLocksWithOmnilockUseCase.execute(dto);
  }
}
