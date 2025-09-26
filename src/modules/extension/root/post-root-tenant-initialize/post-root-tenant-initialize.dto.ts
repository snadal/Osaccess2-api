import { IsString, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';
import { IsNumber } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';
import { TimeZone } from 'src/lib/constants/time-zones.constant';

export class PostRootTenantInitializeDto {
  // MAIN PROPERTIES
  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  // SETTINGS

  @IsEnum(TimeZone)
  timeZone: TimeZone;

  @IsOptional()
  @IsEnum(LANG_ENUM)
  preferredLanguage?: LANG_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;

  // ADMIN CREDENTIALS

  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  rootUserPassword: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  @IsString()
  adminUserPassword: string;

  // LOCAL LOG SERVICE
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useLocalLogService?: boolean;

  // EXTERNAL LOG SERVICE
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useExternalLogService?: boolean;

  @IsOptional()
  @IsString()
  externalLogServiceUrl?: string;

  // OMNILOCK
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  omnilockId?: number;

  @IsOptional()
  @IsString()
  omnilockUsername?: string;

  @IsOptional()
  @IsString()
  omnilockPassword?: string;

  @IsOptional()
  @IsString()
  omnilockHotelData?: string;

  // EXTENSIONS - MANAGEMENT
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffManagementExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasHotelManagementExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeManagementExtension?: boolean;

  // EXTENSIONS - METHODS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareClassicCardMethodExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareDesfireCardMethodExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPasscodeMethodExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEkeyMethodExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWalletMethodExtension?: boolean;

  // EXTENSIONS - NOTIFICATIONS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEmailNotificationExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWhatsappNotificationExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasSMSNotificationExtension?: boolean;

  // EXTENSIONS - PLUGINS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCustomEmailTemplatesPluginExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCardOSAccessV2PluginExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasNetEncoderPluginExtension?: boolean;

  // EXTENSIONS - PMS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMewsPmsIntegrationExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCloudBedsPmsIntegrationExtension?: boolean;
}
