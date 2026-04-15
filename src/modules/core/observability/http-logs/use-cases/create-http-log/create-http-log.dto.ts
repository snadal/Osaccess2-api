import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { HTTP_LOG_DIRECTION_ENUM } from '../../entities/http-log.entity';

export class CreateHttpLogDto {
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  traceId?: string;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  userId?: number;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  apiKeyId?: number;

  @ApiProperty({
    type: String,
  })
  @IsString()
  direction: HTTP_LOG_DIRECTION_ENUM;

  @ApiProperty({
    type: String,
  })
  @IsString()
  method: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  url: string;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  statusCode: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  queryParams?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  requestBody?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  responseBody?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  responseTime: number;
}
