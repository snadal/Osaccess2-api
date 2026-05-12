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

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { UpdateSchedulerDto } from './update-scheduler.dto';
import { UpdateSchedulerUseCase } from './update-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class UpdateSchedulerController {
  constructor(
    private readonly updateSchedulerUseCase: UpdateSchedulerUseCase,
  ) {}

  @Put('access-schedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update access scheduler by ID',
  })
  async updateSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSchedulerDto: UpdateSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    updateSchedulerDto.id = id;
    return await this.updateSchedulerUseCase.execute(updateSchedulerDto);
  }
}
