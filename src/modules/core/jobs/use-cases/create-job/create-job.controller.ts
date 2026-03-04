import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Job } from '../../entities/job.entity';
import { CreateJobDto } from './create-job.dto';
import { CreateJobUseCase } from './create-job.use-case';

@SwaggerDecorator('Core - Jobs')
@Controller()
export class CreateJobController {
  constructor(private readonly createJobUseCase: CreateJobUseCase) {}

  @Post('jobs')
  @Version('1')
  @ApiOperation({
    summary: 'Create job',
  })
  async createJob(
    @Body() createJobDto: CreateJobDto,
  ): Promise<CommonSingleResponseDto<Job>> {
    return await this.createJobUseCase.execute(createJobDto);
  }
}
