import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { TENANT_ENTITY_LANG_ENUM } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateSettingsDto {
  // EXTENSIONS - MANAGEMENT
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffSchedulersExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasHotelExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeExtension?: boolean;

  // EXTENSIONS - ACCESS_CREDENTIALS
  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMobileKeyAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPinCodeOnlineAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPinCodeOfflineAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasKeycardOfflineAccessCredentialExtension?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasKeycardOnlineAccessCredentialExtension?: boolean;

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

  // ACCESS PROVISIONING
  @ApiPropertyOptional({
    type: Boolean,
    description:
      'When true, online access keys (MOBILE_KEY, PIN_CODE_ONLINE, KEYCARD_ONLINE) are provisioned via AccessProvisioningTask queues instead of synchronous Omnilock calls.',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useQueues?: boolean;

  // GENERAL SETTINGS
  @ApiPropertyOptional({ enum: TENANT_ENTITY_LANG_ENUM })
  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  cardEncoderSectors?: string;

  // HOTEL SETTINGS
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelCheckInDefaultReservationDays?: number;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  hotelCheckInDefaultReservationCheckInTime?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  hotelCheckInDefaultReservationCheckOutTime?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelCheckInShowPasscodesAfterGenerate?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelFastKeycardRecording?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useCardOSAccess3GenerateSectorDataV2?: boolean;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelCheckInGuestDigitsForPasscode?: number;

  // STAFF SETTINGS
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffMemberDigitsForPasscode?: number;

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
