import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { GetAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-access-scheduler/get-access-scheduler.use-case';
import { UpdateAccessSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/update-access-scheduler/update-access-scheduler.dto';
import { UpdateAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/update-access-scheduler/update-access-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateAccessSchedulerDto } from './staff-update-access-scheduler.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateAccessSchedulerController {
  constructor(
    private readonly getAccessSchedulerUseCase: GetAccessSchedulerUseCase,
    private readonly updateAccessSchedulerUseCase: UpdateAccessSchedulerUseCase,
  ) {}

  @Put('extensions/staff/access-schedulers/:id')
  @Version('1')
  @RequireRights('staff.accessSchedulers.update')
  @ApiOperation({
    summary: 'Update staff access scheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffAccessSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    const current = await this.getAccessSchedulerUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'Access scheduler does not belong to Staff extension.',
      );
    }

    const merged: UpdateAccessSchedulerDto = { ...dto, id };
    const { extension: _extension, ...rest } = merged;
    return this.updateAccessSchedulerUseCase.execute(
      rest as UpdateAccessSchedulerDto,
    );
  }
}
