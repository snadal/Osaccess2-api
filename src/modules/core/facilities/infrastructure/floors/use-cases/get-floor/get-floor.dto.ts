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
  FLOOR_ENTITY_FIELDS_ENUM,
  FLOOR_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetFloorDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: FLOOR_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_FIELDS_ENUM, { each: true })
  fields?: FLOOR_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: FLOOR_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: FLOOR_ENTITY_INCLUDE_ENUM[];
}
