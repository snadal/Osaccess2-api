import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../../organization/extension-settings/entities/extension-settings.entity';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from '../../entities/access-credential.entity';

export class UpdateAccessCredentialDto {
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
    type: Number,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  accessPolicyId?: number;

  @ApiPropertyOptional({
    enum: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  })
  @IsOptional()
  @IsEnum(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM)
  type?: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validFrom?: Date;

  @ApiPropertyOptional({
    type: Date,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  validTo?: Date;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousAccessCredentials?: boolean;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @Type(() => Number)
  @IsNumber()
  value?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  keyResult?: string;

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  buildingIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  floorIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  spaceIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  subSpaceIds?: number[];
}
