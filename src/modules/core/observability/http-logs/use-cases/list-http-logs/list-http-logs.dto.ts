import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  HTTP_LOG_ENTITY_FIELDS_ENUM,
  HTTP_LOG_ENTITY_INCLUDE_ENUM,
} from '../../entities/http-log.entity';

export const HTTP_LOG_STATUS_CODE_RANGES = [
  '2XX',
  '3XX',
  '4XX',
  '5XX',
] as const;
export type HttpLogStatusCodeRange =
  (typeof HTTP_LOG_STATUS_CODE_RANGES)[number];

export class ListHttpLogsDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    description:
      'Filter by createdAt >= createdAtStart (ISO date or yyyy-MM-dd)',
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtStart?: Date;

  @ApiPropertyOptional({
    description: 'Filter by createdAt <= createdAtEnd (ISO date or yyyy-MM-dd)',
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtEnd?: Date;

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

  @ApiPropertyOptional({
    description: 'Filter by trace ID (exact match)',
  })
  @IsOptional()
  @IsString()
  traceId?: string;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Include sensitive fields (queryParams, requestBody) in the response.',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Include heavy fields (responseBody) in the response. Use with caution on large datasets.',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeHeavyFields?: boolean;

  @ApiPropertyOptional({
    enum: HTTP_LOG_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(HTTP_LOG_ENTITY_FIELDS_ENUM, { each: true })
  fields?: HTTP_LOG_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: HTTP_LOG_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(HTTP_LOG_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: HTTP_LOG_ENTITY_INCLUDE_ENUM[];
}
