import { Controller, Get, Query, Version } from '@nestjs/common';
import { Scheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { ListSchedulersDto } from 'src/modules/core/access/access-schedulers/use-cases/list-schedulers/list-schedulers.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListSchedulersUseCase } from './staff-management-list-schedulers.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListSchedulersController {
  constructor(
    private readonly staffManagementListSchedulersUseCase: StaffManagementListSchedulersUseCase,
  ) {}

  @Get('extensions/staff-management/schedulers')
  @Version('1')
  async listStaffManagementSchedulers(
    @Query() dto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<Scheduler>> {
    return this.staffManagementListSchedulersUseCase.execute(dto);
  }
}
