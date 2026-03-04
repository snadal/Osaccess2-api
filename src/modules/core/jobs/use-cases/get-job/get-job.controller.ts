import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Job } from '../../entities/job.entity';
import { GetJobDto } from './get-job.dto';
import { GetJobUseCase } from './get-job.use-case';

@SwaggerDecorator('Core - Jobs')
@Controller()
export class GetJobController {
  constructor(private readonly getJobUseCase: GetJobUseCase) {}

  @Get('jobs/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get job by ID' })
  async getJobById(
    @Param('id') id: number,
    @Query() getJobDto: GetJobDto,
  ): Promise<CommonSingleResponseDto<Job>> {
    getJobDto.id = Number(id);
    return await this.getJobUseCase.execute(getJobDto);
  }
}
