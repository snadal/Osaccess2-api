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
  BUILDING_ENTITY_FIELDS_ENUM,
  BUILDING_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetBuildingDto {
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
    enum: BUILDING_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(BUILDING_ENTITY_FIELDS_ENUM, { each: true })
  fields?: BUILDING_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: BUILDING_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(BUILDING_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: BUILDING_ENTITY_INCLUDE_ENUM[];
}
