import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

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
  @IsEnum(EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM)
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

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

  // ACCESS_PROFILE
  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  accessProfileEdit?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  accessProfileCreate?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  accessProfileList?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  accessProfileDelete?: boolean;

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
