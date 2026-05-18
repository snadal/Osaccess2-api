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
import { DeleteAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/delete-access-scheduler/delete-access-scheduler.use-case';
import { GetAccessSchedulerUseCase } from 'src/modules/core/access/access-schedulers/use-cases/get-access-scheduler/get-access-scheduler.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteAccessSchedulerController {
  constructor(
    private readonly getAccessSchedulerUseCase: GetAccessSchedulerUseCase,
    private readonly deleteAccessSchedulerUseCase: DeleteAccessSchedulerUseCase,
  ) {}

  @Delete('extensions/staff/access-schedulers/:id')
  @Version('1')
  @RequireRights('staff.accessSchedulers.delete')
  @ApiOperation({
    summary: 'Delete staff access scheduler by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffAccessSchedulerById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getAccessSchedulerUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'Access scheduler does not belong to Staff extension.',
      );
    }

    return this.deleteAccessSchedulerUseCase.execute({ id });
  }
}
