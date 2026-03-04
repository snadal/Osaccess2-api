import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import {
  COMMON_PAGINATION_SORT_ENUM,
  CommonPaginationDto,
} from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils';

import {
  JOB_ENTITY_FIELDS_ENUM,
  JOB_ENTITY_INCLUDE_ENUM,
} from '../../entities/job.entity';

export class ListJobsDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
    description: 'Filter by key IDs',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  keyIds?: number[];

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  queueName?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: JOB_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(JOB_ENTITY_FIELDS_ENUM, { each: true })
  fields?: JOB_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: COMMON_PAGINATION_SORT_ENUM,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiPropertyOptional({
    enum: JOB_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(JOB_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: JOB_ENTITY_INCLUDE_ENUM[];
}
