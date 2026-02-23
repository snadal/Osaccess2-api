import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Sheduler } from '../../entities/shedulers.entity';
import { GetShedulerDto } from './get-sheduler.dto';
import { GetShedulerUseCase } from './get-sheduler.use-case';

@SwaggerDecorator('Core - Shedulers')
@Controller()
export class GetShedulerController {
  constructor(private readonly getShedulerUseCase: GetShedulerUseCase) {}

  @Get('shedulers/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get sheduler by ID',
  })
  async getShedulerById(
    @Param('id') id: number,
    @Query() getShedulerDto: GetShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    getShedulerDto.id = Number(id);
    return await this.getShedulerUseCase.execute(getShedulerDto);
  }
}
