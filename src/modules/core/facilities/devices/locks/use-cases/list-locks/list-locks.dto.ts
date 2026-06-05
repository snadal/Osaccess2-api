import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  LOCK_ENTITY_FIELDS_ENUM,
  LOCK_ENTITY_INCLUDE_ENUM,
  LOCK_ENTITY_TYPE_ENUM,
} from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class ListLocksDto extends CommonPaginationDto {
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
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  lockSlotIds?: number[];

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  externalIds?: number[];

  @ApiPropertyOptional({
    enum: LOCK_ENTITY_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @IsEnum(LOCK_ENTITY_TYPE_ENUM)
  types?: LOCK_ENTITY_TYPE_ENUM;

  @ApiPropertyOptional({
    enum: LOCK_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: LOCK_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsArray()
  @IsEnum(LOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_ENTITY_INCLUDE_ENUM[];
}
