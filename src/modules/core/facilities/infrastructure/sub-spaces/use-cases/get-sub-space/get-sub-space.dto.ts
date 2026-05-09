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
  SUB_SPACE_ENTITY_FIELDS_ENUM,
  SUB_SPACE_ENTITY_INCLUDE_ENUM,
  SUB_SPACE_ENTITY_TYPE_ENUM,
} from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class GetSubSpaceDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    enum: SUB_SPACE_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type?: SUB_SPACE_ENTITY_TYPE_ENUM;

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
    enum: SUB_SPACE_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SUB_SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SUB_SPACE_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: SUB_SPACE_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SUB_SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: SUB_SPACE_ENTITY_INCLUDE_ENUM[];
}
