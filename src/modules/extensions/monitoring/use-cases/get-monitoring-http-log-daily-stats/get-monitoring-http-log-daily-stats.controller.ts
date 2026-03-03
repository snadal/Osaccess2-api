import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  GetMonitoringHttpLogDailyStatsDto,
  HttpLogDailyStat,
} from './get-monitoring-http-log-daily-stats.dto';
import { GetMonitoringHttpLogDailyStatsUseCase } from './get-monitoring-http-log-daily-stats.use-case';

@SwaggerDecorator('Extensions - Monitoring')
@Controller()
export class GetMonitoringHttpLogDailyStatsController {
  constructor(
    private readonly getMonitoringHttpLogDailyStatsUseCase: GetMonitoringHttpLogDailyStatsUseCase,
  ) {}

  @Get('extensions/monitoring/http-logs/daily-stats')
  @Version('1')
  @ApiOperation({
    summary: 'Get HTTP logs daily statistics by status code groups',
  })
  async getMonitoringHttpLogDailyStats(
    @Query()
    getMonitoringHttpLogDailyStatsDto: GetMonitoringHttpLogDailyStatsDto,
  ): Promise<HttpLogDailyStat[]> {
    return await this.getMonitoringHttpLogDailyStatsUseCase.execute(
      getMonitoringHttpLogDailyStatsDto,
    );
  }
}
