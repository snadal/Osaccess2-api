import { Controller, Get, Query, Version } from '@nestjs/common';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { ListSchedulersDto } from 'src/modules/core/access/access-schedulers/use-cases/list-schedulers/list-schedulers.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListSchedulersUseCase } from './staff-list-schedulers.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListSchedulersController {
  constructor(
    private readonly staffListSchedulersUseCase: StaffListSchedulersUseCase,
  ) {}

  @Get('extensions/staff/schedulers')
  @Version('1')
  async listStaffSchedulers(
    @Query() dto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    return this.staffListSchedulersUseCase.execute(dto);
  }
}
