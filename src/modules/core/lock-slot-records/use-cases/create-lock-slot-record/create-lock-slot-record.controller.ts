import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { CreateLockSlotRecordDto } from './create-lock-slot-record.dto';
import { CreateLockSlotRecordUseCase } from './create-lock-slot-record.use-case';

@SwaggerDecorator('Core - LockSlotRecords')
@Controller()
export class CreateLockSlotRecordController {
  constructor(
    private readonly createLockSlotRecordUseCase: CreateLockSlotRecordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('lock-slot-records')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new lock slot record',
  })
  async createLockSlotRecord(
    @Body() createLockSlotRecordDto: CreateLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    return await this.createLockSlotRecordUseCase.execute(
      createLockSlotRecordDto,
    );
  }
}
