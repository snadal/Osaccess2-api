import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiAcceptedResponse, ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  SyncLockSlotRecordsOmnilockAcceptedData,
  SyncLockSlotRecordsOmnilockUseCase,
} from './sync-lock-slot-records-omnilock.use-case';

@SwaggerDecorator('Core - LockSlotRecords')
@Controller()
export class SyncLockSlotRecordsOmnilockController {
  constructor(
    private readonly syncLockSlotRecordsOmnilockUseCase: SyncLockSlotRecordsOmnilockUseCase,
  ) {}

  @Post('lock-slot-records/sync-omnilock')
  @Version('1')
  @RequireRights('audit.openings.list')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary:
      'Accept Omnilock openings sync (async). Pulls lock/history in the background; same processing as Omnilock webhook',
  })
  @ApiAcceptedResponse({
    description:
      'Sync accepted. Heavy work continues in-process; `alreadyRunning` is true when a job for this tenant is already active.',
  })
  async syncLockSlotRecordsOmnilock(): Promise<
    CommonSingleResponseDto<SyncLockSlotRecordsOmnilockAcceptedData>
  > {
    return this.syncLockSlotRecordsOmnilockUseCase.execute();
  }
}
