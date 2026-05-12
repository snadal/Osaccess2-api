import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { ListSchedulersDto } from './list-schedulers.dto';
import { ListSchedulersUseCase } from './list-schedulers.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class ListSchedulersController {
  constructor(private readonly listSchedulersUseCase: ListSchedulersUseCase) {}

  @Get('access-schedulers')
  @Version('1')
  @ApiOperation({ summary: 'List access schedulers' })
  async listSchedulers(
    @Query() listSchedulersDto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    return this.listSchedulersUseCase.execute(listSchedulersDto);
  }
}
