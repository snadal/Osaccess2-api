import { Injectable, Scope } from '@nestjs/common';
import { HTTP_LOG_ENTITY_FIELDS_ENUM } from 'src/modules/core/http-logs/entities/http-log.entity';
import { ListHttpLogsUseCase } from 'src/modules/core/http-logs/use-cases/list-http-logs/list-http-logs.use-case';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';

import {
  GetMonitoringHttpLogDailyStatsDto,
  HttpLogDailyStat,
} from './get-monitoring-http-log-daily-stats.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetMonitoringHttpLogDailyStatsUseCase {
  constructor(private readonly listHttpLogsUseCase: ListHttpLogsUseCase) {}

  async execute(
    getMonitoringHttpLogDailyStatsDto: GetMonitoringHttpLogDailyStatsDto,
  ): Promise<HttpLogDailyStat[]> {
    const { startDate, endDate, statusCodeRanges } =
      getMonitoringHttpLogDailyStatsDto;

    const effectiveStartDate =
      startDate || new Date(new Date().setDate(new Date().getDate() - 30));

    // Use endDate as-is for createdAtEnd (same as list http-logs: inclusive end)
    const effectiveEndDate = endDate ?? new Date();

    const dateRange = this.generateDateRange(
      effectiveStartDate,
      effectiveEndDate,
    );

    const allStats: HttpLogDailyStat[] = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const httpLogs = await this.listHttpLogsUseCase.execute({
        createdAtStart: effectiveStartDate,
        createdAtEnd: effectiveEndDate,
        ...(statusCodeRanges &&
          statusCodeRanges.length > 0 && {
            statusCodeRanges,
          }),
        fields: [
          HTTP_LOG_ENTITY_FIELDS_ENUM.CREATED_AT,
          HTTP_LOG_ENTITY_FIELDS_ENUM.STATUS_CODE,
        ],
        limit: 1000,
        page,
        sort: COMMON_PAGINATION_SORT_ENUM.CREATED_AT,
        order: COMMON_PAGINATION_ORDER_ENUM.ASC,
      });

      if (httpLogs.data.length === 0) {
        hasMore = false;
        break;
      }

      const statsMap = new Map<
        string,
        {
          '2xx': number;
          '3xx': number;
          '4xx': number;
          '5xx': number;
          total: number;
        }
      >();

      for (const log of httpLogs.data) {
        const dateStr = new Date(log.createdAt).toISOString().split('T')[0];
        const existing = statsMap.get(dateStr) || {
          '2xx': 0,
          '3xx': 0,
          '4xx': 0,
          '5xx': 0,
          total: 0,
        };

        if (log.statusCode >= 200 && log.statusCode < 300) {
          existing['2xx']++;
        } else if (log.statusCode >= 300 && log.statusCode < 400) {
          existing['3xx']++;
        } else if (log.statusCode >= 400 && log.statusCode < 500) {
          existing['4xx']++;
        } else if (log.statusCode >= 500 && log.statusCode < 600) {
          existing['5xx']++;
        }
        existing.total++;

        statsMap.set(dateStr, existing);
      }

      for (const stat of dateRange) {
        const existingStat = allStats.find(s => s.date.startsWith(stat));
        const newStat = statsMap.get(stat);

        if (existingStat && newStat) {
          existingStat['2xx'] += newStat['2xx'];
          existingStat['3xx'] += newStat['3xx'];
          existingStat['4xx'] += newStat['4xx'];
          existingStat['5xx'] += newStat['5xx'];
          existingStat.total += newStat.total;
        } else if (!existingStat && newStat) {
          allStats.push({
            date: new Date(stat).toISOString(),
            '2xx': newStat['2xx'],
            '3xx': newStat['3xx'],
            '4xx': newStat['4xx'],
            '5xx': newStat['5xx'],
            total: newStat.total,
          });
        }
      }

      if (httpLogs.data.length < 1000) {
        hasMore = false;
      } else {
        page++;
      }
    }

    // Filter results based on statusCodeRanges if provided
    return dateRange.map(date => {
      const stats = allStats.find(s => s.date.startsWith(date));
      return {
        date: new Date(date).toISOString(),
        '2xx': stats?.['2xx'] ?? 0,
        '3xx': stats?.['3xx'] ?? 0,
        '4xx': stats?.['4xx'] ?? 0,
        '5xx': stats?.['5xx'] ?? 0,
        total: stats?.total ?? 0,
      };
    });
  }

  /**
   * Generates date strings (yyyy-MM-dd) from start to end inclusive, by UTC date.
   */
  private generateDateRange(startDate: Date, endDate: Date): string[] {
    const dates: string[] = [];
    const current = new Date(startDate);
    current.setUTCHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setUTCHours(0, 0, 0, 0);

    while (current.getTime() <= end.getTime()) {
      dates.push(current.toISOString().split('T')[0]);
      current.setUTCDate(current.getUTCDate() + 1);
    }

    return dates;
  }
}
