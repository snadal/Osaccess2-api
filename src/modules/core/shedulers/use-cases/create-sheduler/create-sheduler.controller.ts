import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Sheduler } from '../../entities/shedulers.entity';
import { CreateShedulerDto } from './create-sheduler.dto';
import { CreateShedulerUseCase } from './create-sheduler.use-case';

@SwaggerDecorator('Core - Shedulers')
@Controller()
export class CreateShedulerController {
  constructor(private readonly createShedulerUseCase: CreateShedulerUseCase) {}

  @Post('shedulers')
  @Version('1')
  @ApiOperation({ summary: 'Create sheduler' })
  async createSheduler(
    @Body() createShedulerDto: CreateShedulerDto,
  ): Promise<CommonSingleResponseDto<Sheduler>> {
    return this.createShedulerUseCase.execute(createShedulerDto);
  }
}
