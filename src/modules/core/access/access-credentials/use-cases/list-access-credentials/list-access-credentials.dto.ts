import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../../organization/extension-settings/entities/extension-settings.entity';
import {
  ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM,
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
} from '../../entities/access-credential.entity';

export class ListAccessCredentialsDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM, { each: true })
  extensions?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM, { each: true })
  types?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    enum: ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM, { each: true })
  include?: ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM[];
}
