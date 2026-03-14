import { Controller, Get, Query, Version } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Scheduler } from 'src/modules/core/schedulers/entities/schedulers.entity';
import { ListSchedulersDto } from 'src/modules/core/schedulers/use-cases/list-schedulers/list-schedulers.dto';
import { ListSchedulersUseCase } from 'src/modules/core/schedulers/use-cases/list-schedulers/list-schedulers.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListSchedulersController {
  constructor(private readonly listSchedulersUseCase: ListSchedulersUseCase) {}

  @Get('extensions/staff-management/schedulers')
  @Version('1')
  async listStaffManagementSchedulers(
    @Query() dto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<Scheduler>> {
    const response = await this.listSchedulersUseCase.execute({
      ...(dto as any),
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });

    return response;
  }
}
