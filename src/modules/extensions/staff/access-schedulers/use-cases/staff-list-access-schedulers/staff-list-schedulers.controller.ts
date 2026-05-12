import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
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

  @Get('extensions/staff/access-schedulers')
  @Version('1')
  @ApiOperation({ summary: 'List staff access schedulers' })
  async listStaffSchedulers(
    @Query() dto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    return this.staffListSchedulersUseCase.execute(dto);
  }
}
