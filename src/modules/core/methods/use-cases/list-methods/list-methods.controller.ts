import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Method } from '../../entities/method.entity';
import { ListMethodsDto } from './list-methods.dto';
import { ListMethodsUseCase } from './list-methods.use-case';

@SwaggerDecorator('Core - Methods')
@Controller()
export class ListMethodsController {
  constructor(private readonly listMethodsUseCase: ListMethodsUseCase) {}

  @Get('methods')
  @Version('1')
  @ApiOperation({
    summary: 'List methods',
  })
  async listMethods(
    @Query() listMethodsDto: ListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    return await this.listMethodsUseCase.execute(listMethodsDto);
  }
}
