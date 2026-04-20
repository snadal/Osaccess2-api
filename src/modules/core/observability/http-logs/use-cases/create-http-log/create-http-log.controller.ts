import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HttpLog } from '../../entities/http-log.entity';
import { CreateHttpLogDto } from './create-http-log.dto';
import { CreateHttpLogUseCase } from './create-http-log.use-case';

@SwaggerDecorator('Core - Http Logs')
@Controller()
export class CreateHttpLogController {
  constructor(private readonly createHttpLogUseCase: CreateHttpLogUseCase) {}

  @Post('http-logs')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new http log',
  })
  async createHttpLog(
    @Body() createHttpLogDto: CreateHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    return await this.createHttpLogUseCase.execute(createHttpLogDto);
  }
}
