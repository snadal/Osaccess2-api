import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateExtensionSettingsDto {
  // EXTENSIONS - MANAGEMENT
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffManagementExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasHotelManagementExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeManagementExtension?: boolean;

  // EXTENSIONS - ACCESS_CREDENTIALS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareClassicCardAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareDesfireCardAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPasscodeAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEkeyAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWalletAccessCredentialExtension?: boolean;

  // EXTENSIONS - NOTIFICATIONS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEmailNotificationExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWhatsappNotificationExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasSMSNotificationExtension?: boolean;

  // EXTENSIONS - PLUGINS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCustomEmailTemplatesPluginExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCardOSAccessV2PluginExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasNetEncoderPluginExtension?: boolean;

  // EXTENSIONS - PMS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMewsPmsIntegrationExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCloudBedsPmsIntegrationExtension?: boolean;

  // HOTEL SETTINGS
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInDefaultReservationDays?: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckInTime?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckOutTime?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelManagementCheckInShowPasscodesAfterGenerate?: boolean;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInGuestDigitsForPasscode?: number;

  // STAFF SETTINGS
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffManagementMemberDigitsForPasscode?: number;

  // MIFARE CLASSIC CARD SETTINGS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareClassicCardAccessCredentialShowFullCardUid?: boolean;

  // MIFARE DESFIRE CARD SETTINGS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareDesfireCardAccessCredentialShowFullCardUid?: boolean;

  // EACCESS_KEY SETTINGS
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUrl()
  ekeyAccessCredentialMovileAppIOSURL?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUrl()
  ekeyAccessCredentialMovileAppAndroidURL?: string;

  // CARDOSACCESS SETTINGS
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUrl()
  cardOSAccessV2PluginURL?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  cardOSAccessV2PluginIsACR?: boolean;

  // NET CARD ENCODER SETTINGS
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUrl()
  netCardEncoderPluginURL?: string;
}
