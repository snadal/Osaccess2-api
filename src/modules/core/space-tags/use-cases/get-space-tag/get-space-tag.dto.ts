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
  SPACE_TAG_ENTITY_FIELDS_ENUM,
  SPACE_TAG_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetSpaceTagDto {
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
    enum: SPACE_TAG_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_TAG_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_TAG_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: SPACE_TAG_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_TAG_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: SPACE_TAG_ENTITY_INCLUDE_ENUM[];
}
