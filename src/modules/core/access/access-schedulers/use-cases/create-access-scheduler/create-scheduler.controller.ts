import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { CreateSchedulerDto } from './create-scheduler.dto';
import { CreateSchedulerUseCase } from './create-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class CreateSchedulerController {
  constructor(
    private readonly createSchedulerUseCase: CreateSchedulerUseCase,
  ) {}

  @Post('access-schedulers')
  @Version('1')
  @ApiOperation({ summary: 'Create access scheduler' })
  async createScheduler(
    @Body() createSchedulerDto: CreateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    return this.createSchedulerUseCase.execute(createSchedulerDto);
  }
}
