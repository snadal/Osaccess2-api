import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Job } from '../../entities/job.entity';
import { UpdateJobDto } from './update-job.dto';
import { UpdateJobUseCase } from './update-job.use-case';

@SwaggerDecorator('Core - Jobs')
@Controller()
export class UpdateJobController {
  constructor(private readonly updateJobUseCase: UpdateJobUseCase) {}

  @Put('jobs/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update job by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateJobById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateJobDto: UpdateJobDto,
  ): Promise<CommonSingleResponseDto<Job>> {
    updateJobDto.id = id;
    return await this.updateJobUseCase.execute(updateJobDto);
  }
}
