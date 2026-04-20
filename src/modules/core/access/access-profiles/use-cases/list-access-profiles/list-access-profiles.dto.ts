import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  ACCESS_PROFILE_ENTITY_FIELDS_ENUM,
  ACCESS_PROFILE_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class ListAccessProfilesDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM, { each: true })
  extensions?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM[];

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
  include?: ACCESS_PROFILE_ENTITY_INCLUDE_ENUM[];
}
