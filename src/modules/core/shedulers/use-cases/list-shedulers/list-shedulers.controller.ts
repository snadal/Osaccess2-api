import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Sheduler } from '../../entities/shedulers.entity';
import { ListShedulersDto } from './list-shedulers.dto';
import { ListShedulersUseCase } from './list-shedulers.use-case';

@SwaggerDecorator('Core - Shedulers')
@Controller()
export class ListShedulersController {
  constructor(private readonly listShedulersUseCase: ListShedulersUseCase) {}

  @Get('shedulers')
  @Version('1')
  @ApiOperation({
    summary: 'List shedulers',
  })
  async listShedulers(
    @Query() listShedulersDto: ListShedulersDto,
  ): Promise<CommonListResponseDto<Sheduler>> {
    return await this.listShedulersUseCase.execute(listShedulersDto);
  }
}
