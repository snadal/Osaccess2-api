import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { DeleteSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/delete-scheduler/delete-scheduler.use-case';
import { GetSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-scheduler/get-scheduler.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteSchedulerController {
  constructor(
    private readonly getSchedulerUseCase: GetSchedulerUseCase,
    private readonly deleteSchedulerUseCase: DeleteSchedulerUseCase,
  ) {}

  @Delete('extensions/staff/schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management scheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffSchedulerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getSchedulerUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Scheduler does not belong to Staff extension.',
      );
    }

    return this.deleteSchedulerUseCase.execute({ id });
  }
}
