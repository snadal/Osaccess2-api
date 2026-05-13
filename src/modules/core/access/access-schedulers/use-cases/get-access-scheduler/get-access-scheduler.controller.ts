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
import { GetAccessSchedulerDto } from './get-access-scheduler.dto';
import { GetAccessSchedulerUseCase } from './get-access-scheduler.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class GetAccessSchedulerController {
  constructor(
    private readonly getAccessSchedulerUseCase: GetAccessSchedulerUseCase,
  ) {}

  @Get('access-schedulers/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get access scheduler by ID' })
  async getAccessSchedulerById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getAccessSchedulerDto: GetAccessSchedulerDto,
  ): Promise<CommonSingleResponseDto<AccessScheduler>> {
    getAccessSchedulerDto.id = id;
    return this.getAccessSchedulerUseCase.execute(getAccessSchedulerDto);
  }
}
