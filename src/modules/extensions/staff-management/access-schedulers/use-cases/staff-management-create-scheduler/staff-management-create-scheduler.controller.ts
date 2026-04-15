import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Scheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { CreateSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.dto';
import { CreateSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateSchedulerDto } from './staff-management-create-scheduler.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateSchedulerController {
  constructor(
    private readonly createSchedulerUseCase: CreateSchedulerUseCase,
  ) {}

  @Post('extensions/staff-management/schedulers')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management scheduler',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementScheduler(
    @Body() dto: StaffManagementCreateSchedulerDto,
  ): Promise<CommonSingleResponseDto<Scheduler>> {
    return this.createSchedulerUseCase.execute({
      ...(dto as any),
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    } as CreateSchedulerDto);
  }
}
