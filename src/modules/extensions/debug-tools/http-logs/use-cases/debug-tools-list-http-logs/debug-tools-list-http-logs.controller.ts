import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { HttpLog } from 'src/modules/core/observability/http-logs/entities/http-log.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { DebugToolsListHttpLogsDto } from './debug-tools-list-http-logs.dto';
import { DebugToolsListHttpLogsUseCase } from './debug-tools-list-http-logs.use-case';

@SwaggerDecorator('Extensions - Debug Tools')
@Controller()
export class DebugToolsListHttpLogsController {
  constructor(
    private readonly debugToolsListHttpLogsUseCase: DebugToolsListHttpLogsUseCase,
  ) {}

  @Get('extensions/debug-tools/http-logs')
  @Version('1')
  @ApiOperation({
    summary: 'List debug tools http logs',
  })
  async listHttpLogs(
    @Query() dto: DebugToolsListHttpLogsDto,
  ): Promise<CommonListResponseDto<HttpLog>> {
    return await this.debugToolsListHttpLogsUseCase.execute(dto);
  }
}
