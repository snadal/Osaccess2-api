import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  ACCESS_PROFILE_ENTITY_FIELDS_ENUM,
  ACCESS_PROFILE_ENTITY_INCLUDE_ENUM,
} from '../../entities/access-profile.entity';

export class GetAccessProfileDto {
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
    enum: ACCESS_PROFILE_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_PROFILE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_PROFILE_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_PROFILE_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_PROFILE_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: ACCESS_PROFILE_ENTITY_INCLUDE_ENUM[];

  /** Alias of `includeRelations` (list endpoints use `include`). */
  @ApiPropertyOptional({
    enum: ACCESS_PROFILE_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_PROFILE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: ACCESS_PROFILE_ENTITY_INCLUDE_ENUM[];
}
