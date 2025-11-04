import { ApiProperty } from '@nestjs/swagger';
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
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetFloorDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: FLOOR_ENTITY_FIELDS_ENUM,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_FIELDS_ENUM, { each: true })
  fields?: FLOOR_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: FLOOR_ENTITY_INCLUDE_ENUM,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_INCLUDE_ENUM, { each: true })
  include?: FLOOR_ENTITY_INCLUDE_ENUM[];
}
