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
import { Scheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { UpdateSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/update-scheduler/update-scheduler.dto';
import { UpdateSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/update-scheduler/update-scheduler.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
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

  @Put('extensions/staff/schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management scheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateSchedulerDto,
  ): Promise<CommonSingleResponseDto<Scheduler>> {
    const current = await this.getSchedulerUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Scheduler does not belong to Staff extension.',
      );
    }

    const dtoWithId = { ...(dto as any), id } as UpdateSchedulerDto;
    const { extension, ...rest } = dtoWithId as any;
    return this.updateSchedulerUseCase.execute(rest as UpdateSchedulerDto);
  }
}
