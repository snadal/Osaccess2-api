import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM,
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../../organization/extension-settings/entities/extension-settings.entity';

export class GetAccessCredentialDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM)
  extension?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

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
  includeRelations?: ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM[];
}
