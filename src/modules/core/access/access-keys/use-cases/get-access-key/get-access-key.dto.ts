import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import {
  ACCESS_KEY_ENTITY_FIELDS_ENUM,
  ACCESS_KEY_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class GetAccessKeyDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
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
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM)
  type?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  // Hidden. Only for LockSlotRecord.
  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  value?: string;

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
    enum: ACCESS_KEY_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_KEY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: ACCESS_KEY_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: ACCESS_KEY_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(ACCESS_KEY_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: ACCESS_KEY_ENTITY_INCLUDE_ENUM[];
}
