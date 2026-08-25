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
  PullLockSlotRecordsFromOmnilockAcceptedData,
  PullLockSlotRecordsFromOmnilockUseCase,
} from './pull-lock-slot-records-from-omnilock.use-case';

@SwaggerDecorator('Core - LockSlotRecords')
@Controller()
export class PullLockSlotRecordsFromOmnilockController {
  constructor(
    private readonly pullLockSlotRecordsFromOmnilockUseCase: PullLockSlotRecordsFromOmnilockUseCase,
  ) {}

  @Post('lock-slot-records/pull-from-omnilock')
  @Version('1')
  @RequireRights('audit.openings.list')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary:
      'Accept Omnilock openings pull (async). Pulls lock/history in the background; same processing as Omnilock webhook',
  })
  @ApiAcceptedResponse({
    description:
      'Pull accepted. Heavy work continues in-process; `alreadyRunning` is true when a job for this tenant is already active.',
  })
  async pullLockSlotRecordsFromOmnilock(): Promise<
    CommonSingleResponseDto<PullLockSlotRecordsFromOmnilockAcceptedData>
  > {
    return this.pullLockSlotRecordsFromOmnilockUseCase.execute();
  }
}
