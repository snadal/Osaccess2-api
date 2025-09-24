import { Transform } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostTenantDto {
  @IsString()
  name: string;

  @IsString()
  subdomain: string;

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

  @IsString()
  timeZone: string;

  @IsOptional()
  @IsString()
  apiKey?: string;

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

  // SETTINGS

  @IsOptional()
  @IsString()
  preferredLanguage?: string;

  @IsOptional()
  @IsString()
  mobileAppIOSURL?: string;

  @IsOptional()
  @IsString()
  mobileAppAndroidURL?: string;

  // EXTENSIONS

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

  // NOTIFICATIONS EXTENSIONS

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

  // PLUGINS EXTENSIONS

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

  // PMS EXTENSIONS

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMewsPmsIntegrationExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCloudBedsPmsIntegrationExtension?: boolean;
}
