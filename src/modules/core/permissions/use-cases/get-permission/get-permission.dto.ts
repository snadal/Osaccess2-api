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
  PERMISSION_ENTITY_FIELDS_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/permissions/entities/permission.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetPermissionDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
    description: 'Reservation code (permission code) like MD3X-DX42',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: PERMISSION_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PERMISSION_ENTITY_FIELDS_ENUM, { each: true })
  fields?: PERMISSION_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: PERMISSION_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PERMISSION_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: PERMISSION_ENTITY_INCLUDE_ENUM[];
}
