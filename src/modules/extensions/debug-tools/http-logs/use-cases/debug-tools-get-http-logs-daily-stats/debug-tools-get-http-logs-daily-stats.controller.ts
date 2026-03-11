import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  GetDebugToolsHttpLogsDailyStatsDto,
  HttpLogDailyStat,
} from './debug-tools-get-http-logs-daily-stats.dto';
import { GetDebugToolsHttpLogsDailyStatsUseCase } from './debug-tools-get-http-logs-daily-stats.use-case';

@SwaggerDecorator('Extensions - Debug Tools')
@Controller()
export class GetDebugToolsHttpLogsDailyStatsController {
  constructor(
    private readonly getDebugToolsHttpLogsDailyStatsUseCase: GetDebugToolsHttpLogsDailyStatsUseCase,
  ) {}

  @Get('extensions/debug-tools/http-logs/daily-stats')
  @Version('1')
  @ApiOperation({
    summary: 'Get HTTP logs daily statistics by status code groups',
  })
  async getHttpLogsDailyStats(
    @Query() dto: GetDebugToolsHttpLogsDailyStatsDto,
  ): Promise<HttpLogDailyStat[]> {
    return await this.getDebugToolsHttpLogsDailyStatsUseCase.execute(dto);
  }
}
