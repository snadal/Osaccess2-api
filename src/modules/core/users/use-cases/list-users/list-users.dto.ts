import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_FIELDS_ENUM,
  USER_ENTITY_INCLUDE_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class ListUsersDto extends CommonPaginationDto {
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
    required: false,
    description: 'Filter by role IDs (roleId)',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  roles?: number[]; // Now represents roleIds

  @ApiPropertyOptional({
    enum: USER_ENTITY_EXTENSION_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_EXTENSION_ENUM, { each: true })
  extensions?: USER_ENTITY_EXTENSION_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

  @ApiPropertyOptional({
    enum: USER_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_FIELDS_ENUM, { each: true })
  fields?: USER_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: USER_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: USER_ENTITY_INCLUDE_ENUM[];
}
