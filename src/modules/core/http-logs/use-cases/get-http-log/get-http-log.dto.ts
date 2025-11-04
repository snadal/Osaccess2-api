import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  HTTP_LOG_ENTITY_FIELDS_ENUM,
  HTTP_LOG_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetHttpLogDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => String)
  @IsString()
  traceId?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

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
