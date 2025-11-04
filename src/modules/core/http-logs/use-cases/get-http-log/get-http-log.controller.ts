import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HttpLog } from '../../entities/http-log.entity';
import { GetHttpLogDto } from './get-http-log.dto';
import { GetHttpLogUseCase } from './get-http-log.use-case';

@SwaggerDecorator('Core - Http Logs')
@Controller()
export class GetHttpLogController {
  constructor(private readonly getHttpLogUseCase: GetHttpLogUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('http-logs/trace/:traceId')
  @Version('1')
  @ApiOperation({
    summary: 'Get http log by Trace ID',
  })
  async getHttpLogByTraceId(
    @Param('traceId') traceId: string,
    @Query() getHttpLogDto: GetHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    getHttpLogDto.traceId = traceId;
    return await this.getHttpLogUseCase.execute(getHttpLogDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('http-logs/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get http log by ID',
  })
  async getHttpLogById(
    @Param('id') id: number,
    @Query() getHttpLogDto: GetHttpLogDto,
  ): Promise<CommonSingleResponseDto<HttpLog>> {
    getHttpLogDto.id = Number(id);
    return await this.getHttpLogUseCase.execute(getHttpLogDto);
  }
}
