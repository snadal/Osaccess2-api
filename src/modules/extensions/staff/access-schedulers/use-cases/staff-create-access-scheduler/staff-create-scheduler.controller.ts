import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { CreateSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.dto';
import { CreateSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/create-scheduler/create-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateSchedulerDto } from './staff-create-scheduler.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateSchedulerController {
  constructor(
    private readonly createSchedulerUseCase: CreateSchedulerUseCase,
  ) {}

  @Post('extensions/staff/access-schedulers')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff access scheduler',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffScheduler(
    @Body() dto: StaffCreateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    return this.createSchedulerUseCase.execute({
      ...(dto as any),
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    } as CreateSchedulerDto);
  }
}
