import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../extension-settings/entities/extension-settings.entity';

export class CreateRoleDto {
  @ApiProperty({
    type: String,
    description: 'Role name (e.g., ROOT, ADMIN)',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    enum: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM,
  })
  @IsOptional()
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM)
  extension?: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  staffMemberEdit?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  staffMemberCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  staffMemberDelete?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  staffMemberList?: boolean;

  // PROFILE
  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  profileEdit?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  profileCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  profileList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  profileDelete?: boolean;

  // HOTEL MANAGEMENT
  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hotelManagementEdit?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hotelManagementCreate?: boolean;

  // HOTEL MANAGEMENT
  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hotelManagementDelete?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hotelManagementList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  openingList?: boolean;

  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  userIds?: number[];
}
