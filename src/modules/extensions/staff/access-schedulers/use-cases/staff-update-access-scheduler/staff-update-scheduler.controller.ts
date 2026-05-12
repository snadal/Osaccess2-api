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
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { UpdateSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/update-scheduler/update-scheduler.dto';
import { UpdateSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/update-scheduler/update-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateSchedulerDto } from './staff-update-scheduler.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateSchedulerController {
  constructor(
    private readonly getSchedulerUseCase: GetSchedulerUseCase,
    private readonly updateSchedulerUseCase: UpdateSchedulerUseCase,
  ) {}

  @Put('extensions/staff/access-schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff access scheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    const current = await this.getSchedulerUseCase.execute({ id });

    if (
      current.data.extension !==
      SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF
    ) {
      throw new UnprocessableEntityException(
        'Access scheduler does not belong to Staff extension.',
      );
    }

    const merged: UpdateSchedulerDto = { ...dto, id };
    const { extension: _extension, ...rest } = merged;
    return this.updateSchedulerUseCase.execute(rest as UpdateSchedulerDto);
  }
}
