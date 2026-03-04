import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  PROFILE_ENTITY_FIELDS_ENUM,
  PROFILE_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/profiles/entities/profile.entity';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../extension-settings/entities/extension-settings.entity';

export class ListProfilesDto extends CommonPaginationDto {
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
    enum: PROFILE_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PROFILE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: PROFILE_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: PROFILE_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PROFILE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: PROFILE_ENTITY_INCLUDE_ENUM[];
}
