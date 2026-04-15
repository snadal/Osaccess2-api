import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Scheduler } from '../../entities/schedulers.entity';
import { ListSchedulersDto } from './list-schedulers.dto';
import { ListSchedulersUseCase } from './list-schedulers.use-case';

@SwaggerDecorator('Core - Schedulers')
@Controller()
export class ListSchedulersController {
  constructor(private readonly listSchedulersUseCase: ListSchedulersUseCase) {}

  @Get('schedulers')
  @Version('1')
  @ApiOperation({ summary: 'List schedulers' })
  async listSchedulers(
    @Query() listSchedulersDto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<Scheduler>> {
    return this.listSchedulersUseCase.execute(listSchedulersDto);
  }
}
