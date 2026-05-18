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
import { CreateAccessSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/create-access-scheduler/create-access-scheduler.dto';
import { CreateAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/create-access-scheduler/create-access-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateAccessSchedulerDto } from './staff-create-access-scheduler.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateAccessSchedulerController {
  constructor(
    private readonly createAccessSchedulerUseCase: CreateAccessSchedulerUseCase,
  ) {}

  @Post('extensions/staff/access-schedulers')
  @Version('1')
  @RequireRights('staff.accessSchedulers.create')
  @ApiOperation({
    summary: 'Create staff access scheduler',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffAccessScheduler(
    @Body() dto: StaffCreateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    return this.createAccessSchedulerUseCase.execute({
      ...(dto as any),
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    } as CreateAccessSchedulerDto);
  }
}
