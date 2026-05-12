import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/schedulers.entity';
import { UpdateSchedulerDto } from './update-scheduler.dto';
import { UpdateSchedulerUseCase } from './update-scheduler.use-case';

@SwaggerDecorator('Core - Schedulers')
@Controller()
export class UpdateSchedulerController {
  constructor(
    private readonly updateSchedulerUseCase: UpdateSchedulerUseCase,
  ) {}

  @Put('schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update scheduler by ID',
  })
  async updateSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSchedulerDto: UpdateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    updateSchedulerDto.id = id;
    return await this.updateSchedulerUseCase.execute(updateSchedulerDto);
  }
}
