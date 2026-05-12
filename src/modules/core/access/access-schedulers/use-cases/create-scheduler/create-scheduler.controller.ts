import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/schedulers.entity';
import { CreateSchedulerDto } from './create-scheduler.dto';
import { CreateSchedulerUseCase } from './create-scheduler.use-case';

@SwaggerDecorator('Core - Schedulers')
@Controller()
export class CreateSchedulerController {
  constructor(
    private readonly createSchedulerUseCase: CreateSchedulerUseCase,
  ) {}

  @Post('schedulers')
  @Version('1')
  @ApiOperation({ summary: 'Create scheduler' })
  async createScheduler(
    @Body() createSchedulerDto: CreateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    return this.createSchedulerUseCase.execute(createSchedulerDto);
  }
}
