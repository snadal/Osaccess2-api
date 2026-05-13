import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { ListAccessSchedulersDto } from 'src/modules/core/access/access-schedulers/use-cases/list-access-schedulers/list-access-schedulers.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListAccessSchedulersUseCase } from './staff-list-access-schedulers.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListAccessSchedulersController {
  constructor(
    private readonly staffListAccessSchedulersUseCase: StaffListAccessSchedulersUseCase,
  ) {}

  @Get('extensions/staff/access-schedulers')
  @Version('1')
  @ApiOperation({ summary: 'List staff access schedulers' })
  async listStaffAccessSchedulers(
    @Query() dto: ListAccessSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    return this.staffListAccessSchedulersUseCase.execute(dto);
  }
}
