import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  HttpLogDailyStat,
  ObservabilityGetHttpLogsDailyStatsDto,
} from './observability-get-http-logs-daily-stats.dto';
import { ObservabilityGetHttpLogsDailyStatsUseCase } from './observability-get-http-logs-daily-stats.use-case';

@SwaggerDecorator('Extensions - Observability')
@Controller()
export class ObservabilityGetHttpLogsDailyStatsController {
  constructor(
    private readonly observabilityGetHttpLogsDailyStatsUseCase: ObservabilityGetHttpLogsDailyStatsUseCase,
  ) {}

  @Get('extensions/observability/http-logs/daily-stats')
  @Version('1')
  @RequireRights('observability.httpLogs.list')
  @ApiOperation({
    summary: 'Get HTTP logs daily statistics by status code groups',
  })
  async getHttpLogsDailyStats(
    @Query() dto: ObservabilityGetHttpLogsDailyStatsDto,
  ): Promise<HttpLogDailyStat[]> {
    return await this.observabilityGetHttpLogsDailyStatsUseCase.execute(dto);
  }
}
