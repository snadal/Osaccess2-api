import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { ListLockSlotRecordsDto } from './list-lock-slot-records.dto';
import { ListLockSlotRecordsUseCase } from './list-lock-slot-records.use-case';

// In the future add GET accessKey/:accessKey/lock-record
// In the future add GET space/:space/lock-record

@SwaggerDecorator('Core - LockSlotRecords')
@Controller()
export class ListLockSlotRecordsController {
  constructor(
    private readonly listLockSlotRecordsUseCase: ListLockSlotRecordsUseCase,
  ) {}

  @Get('lock-slot-records')
  @Version('1')
  @RequireRights('audit.openings.list')
  @ApiOperation({
    summary: 'List lock slot records',
  })
  async listLockSlotRecords(
    @Query() listLockSlotRecordsDto: ListLockSlotRecordsDto,
  ): Promise<CommonListResponseDto<LockSlotRecord>> {
    return await this.listLockSlotRecordsUseCase.execute(
      listLockSlotRecordsDto,
    );
  }
}
