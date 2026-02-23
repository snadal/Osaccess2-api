import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { COMMON_PAGINATION_SORT_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  INCIDENCE_REPORT_ENTITY_FIELDS_ENUM,
  INCIDENCE_REPORT_ENTITY_INCLUDE_ENUM,
} from '../../entities/incidence-report.entity';

export class GetIncidenceReportDto {
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  traceId?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: INCIDENCE_REPORT_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(INCIDENCE_REPORT_ENTITY_FIELDS_ENUM, { each: true })
  fields?: INCIDENCE_REPORT_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({ enum: COMMON_PAGINATION_SORT_ENUM })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiPropertyOptional({
    enum: INCIDENCE_REPORT_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(INCIDENCE_REPORT_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: INCIDENCE_REPORT_ENTITY_INCLUDE_ENUM[];
}
