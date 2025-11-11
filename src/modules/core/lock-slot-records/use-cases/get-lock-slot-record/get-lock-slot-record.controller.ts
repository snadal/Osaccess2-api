import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { LockSlotRecord } from '../../entities/lock-slot-record.entity';
import { GetLockSlotRecordDto } from './get-lock-slot-record.dto';
import { GetLockSlotRecordUseCase } from './get-lock-slot-record.use-case';

@SwaggerDecorator('Core - LockSlotRecords')
@Controller()
export class GetLockSlotRecordController {
  constructor(
    private readonly getLockSlotRecordUseCase: GetLockSlotRecordUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('lock-slot-records/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock slot record by ID',
  })
  async getLockSlotRecordById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getLockSlotRecordDto: GetLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    getLockSlotRecordDto.id = id;
    return await this.getLockSlotRecordUseCase.execute(getLockSlotRecordDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('lock-slot-records/external-id/:externalId')
  @Version('1')
  @ApiOperation({
    summary: 'Get lock slot record by external ID',
  })
  async getLockSlotRecordByExternalId(
    @Param('externalId') externalId: string,
    @Query() getLockSlotRecordDto: GetLockSlotRecordDto,
  ): Promise<CommonSingleResponseDto<LockSlotRecord>> {
    getLockSlotRecordDto.externalId = externalId;
    return await this.getLockSlotRecordUseCase.execute(getLockSlotRecordDto);
  }
}
