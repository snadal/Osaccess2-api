import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { CreateAccessSchedulerDto } from './create-access-scheduler.dto';
import { CreateAccessSchedulerUseCase } from './create-access-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class CreateAccessSchedulerController {
  constructor(
    private readonly createAccessSchedulerUseCase: CreateAccessSchedulerUseCase,
  ) {}

  @Post('access-schedulers')
  @Version('1')
  @RequireRights('staff.accessSchedulers.create')
  @ApiOperation({ summary: 'Create access scheduler' })
  async createAccessScheduler(
    @Body() createAccessSchedulerDto: CreateAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    return this.createAccessSchedulerUseCase.execute(createAccessSchedulerDto);
  }
}
