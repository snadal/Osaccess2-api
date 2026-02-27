import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDate, IsIn, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export const HTTP_LOG_STATUS_CODE_RANGES = [
  '2XX',
  '3XX',
  '4XX',
  '5XX',
] as const;
export type HttpLogStatusCodeRange =
  (typeof HTTP_LOG_STATUS_CODE_RANGES)[number];

export class GetMonitoringHttpLogDailyStatsDto {
  @ApiPropertyOptional({
    description:
      'Filter by createdAt >= startDate (ISO date or yyyy-MM-dd)',
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Filter by createdAt <= endDate (ISO date or yyyy-MM-dd)',
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description:
      'Filter by HTTP status code ranges: 2XX (200-299), 3XX, 4XX, 5XX',
    enum: HTTP_LOG_STATUS_CODE_RANGES,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsIn(HTTP_LOG_STATUS_CODE_RANGES, { each: true })
  statusCodeRanges?: HttpLogStatusCodeRange[];
}

export interface HttpLogDailyStat {
  date: string;
  '2xx': number;
  '3xx': number;
  '4xx': number;
  '5xx': number;
  total: number;
}
