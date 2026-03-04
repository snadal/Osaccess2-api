import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Job } from '../../entities/job.entity';
import { ListJobsDto } from './list-jobs.dto';
import { ListJobsUseCase } from './list-jobs.use-case';

@SwaggerDecorator('Core - Jobs')
@Controller()
export class ListJobsController {
  constructor(private readonly listJobsUseCase: ListJobsUseCase) {}

  @Get('jobs')
  @Version('1')
  @ApiOperation({
    summary: 'Get job list',
  })
  async listJobs(
    @Query() listJobsDto: ListJobsDto,
  ): Promise<CommonListResponseDto<Job>> {
    return this.listJobsUseCase.execute(listJobsDto);
  }
}
