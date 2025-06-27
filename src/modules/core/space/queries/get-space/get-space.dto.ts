import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  SPACE_ENTITY_FIELDS_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { ApiProperty } from '@nestjs/swagger';

export class GetSpaceDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    enum: SPACE_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type?: SPACE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  code?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: SPACE_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: SPACE_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SPACE_ENTITY_INCLUDE_ENUM[];
}
