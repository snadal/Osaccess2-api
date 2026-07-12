import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  ACCESS_POLICY_ENTITY_FIELDS_ENUM,
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class ListAccessPolicyDto extends CommonPaginationDto {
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
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ownerIds?: number[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    description:
      'When true, returns only open hotel reservations: active, not checked out, and not past validTo.',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  openReservationsOnly?: boolean;

  @ApiPropertyOptional({
    enum: ACCESS_POLICY_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_POLICY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_POLICY_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_POLICY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: ACCESS_POLICY_ENTITY_INCLUDE_ENUM[];

  @ApiPropertyOptional({
    enum: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(SETTINGS_ENTITY_EXTENSION_LIST_ENUM, { each: true })
  extensions?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM[];
}
