import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Scheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { GetSchedulerDto } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.dto';
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetSchedulerController {
  constructor(private readonly getSchedulerUseCase: GetSchedulerUseCase) {}

  @Get('extensions/staff-management/schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management scheduler by id',
  })
  async getStaffManagementSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetSchedulerDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Scheduler>> {
    const response = await this.getSchedulerUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Scheduler does not belong to Staff Management extension.',
      );
    }

    return response as CommonSingleResponseDto<Scheduler>;
  }
}
