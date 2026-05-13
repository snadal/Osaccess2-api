import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessScheduler } from '../../entities/access-scheduler.entity';
import { ListAccessSchedulersDto } from './list-access-schedulers.dto';
import { ListAccessSchedulersUseCase } from './list-access-schedulers.use-case';

@SwaggerDecorator('Core - Access schedulers')
@Controller()
export class ListAccessSchedulersController {
  constructor(
    private readonly listAccessSchedulersUseCase: ListAccessSchedulersUseCase,
  ) {}

  @Get('access-schedulers')
  @Version('1')
  @ApiOperation({ summary: 'List access schedulers' })
  async listAccessSchedulers(
    @Query() listAccessSchedulersDto: ListAccessSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    return this.listAccessSchedulersUseCase.execute(listAccessSchedulersDto);
  }
}
