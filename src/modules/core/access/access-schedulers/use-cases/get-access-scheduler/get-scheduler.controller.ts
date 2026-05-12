import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { GetSchedulerDto } from './get-scheduler.dto';
import { GetSchedulerUseCase } from './get-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class GetSchedulerController {
  constructor(private readonly getSchedulerUseCase: GetSchedulerUseCase) {}

  @Get('access-schedulers/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get access scheduler by ID' })
  async getSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getSchedulerDto: GetSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    getSchedulerDto.id = id;
    return this.getSchedulerUseCase.execute(getSchedulerDto);
  }
}
