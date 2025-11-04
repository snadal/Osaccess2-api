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
  LOCK_ENTITY_FIELDS_ENUM,
  LOCK_ENTITY_INCLUDE_ENUM,
  LOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetLockDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  externalId?: number;

  @ApiProperty({
    enum: LOCK_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(LOCK_ENTITY_TYPE_ENUM)
  type?: LOCK_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  alias?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: LOCK_ENTITY_FIELDS_ENUM,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_ENTITY_FIELDS_ENUM, { each: true })
  fields?: LOCK_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: LOCK_ENTITY_INCLUDE_ENUM,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(LOCK_ENTITY_INCLUDE_ENUM, { each: true })
  include?: LOCK_ENTITY_INCLUDE_ENUM[];
}
