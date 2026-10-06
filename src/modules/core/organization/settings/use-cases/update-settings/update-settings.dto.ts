import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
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

export class UpdateSettingsDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  // EXTENSIONS - MANAGEMENT
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffSchedulersExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasHotelExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeExtension?: boolean;

  // EXTENSIONS - ACCESS_CREDENTIALS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMobileKeyAccessCredentialExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPinCodeOnlineAccessCredentialExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPinCodeOfflineAccessCredentialExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasKeycardOfflineAccessCredentialExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasKeycardOnlineAccessCredentialExtension?: boolean;

  // EXTENSIONS - NOTIFICATIONS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEmailNotificationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWhatsappNotificationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasSMSNotificationExtension?: boolean;

  // EXTENSIONS - PLUGINS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCustomEmailTemplatesPluginExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCardOSAccessV2PluginExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasNetEncoderPluginExtension?: boolean;

  // EXTENSIONS - PMS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMewsPmsIntegrationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCloudBedsPmsIntegrationExtension?: boolean;

  // ACCESS PROVISIONING
  @ApiProperty({
    type: Boolean,
    required: false,
    description:
      'When true, online access keys (MOBILE_KEY, PIN_CODE_ONLINE, KEYCARD_ONLINE) are provisioned via AccessProvisioningTask queues instead of synchronous Omnilock calls.',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useQueues?: boolean;

  // GENERAL SETTINGS
  @ApiProperty({
    type: String,
    required: false,
    enum: TENANT_ENTITY_LANG_ENUM,
  })
  @IsOptional()
  @IsEnum(TENANT_ENTITY_LANG_ENUM)
  preferredLanguage?: TENANT_ENTITY_LANG_ENUM;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  infrastructureCodeDigitsForRoomSpaces?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  cardEncoderSectors?: string;

  // HOTEL SETTINGS
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelCheckInDefaultReservationDays?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  hotelCheckInDefaultReservationCheckInTime?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  hotelCheckInDefaultReservationCheckOutTime?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelCheckInShowPasscodesAfterGenerate?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelFastKeycardRecording?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  useCardOSAccess3GenerateSectorDataV2?: boolean;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelCheckInGuestDigitsForPasscode?: number;

  // STAFF SETTINGS
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffMemberDigitsForPasscode?: number;

  // MIFARE CLASSIC CARD SETTINGS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareClassicCardAccessCredentialShowFullCardUid?: boolean;

  // MIFARE DESFIRE CARD SETTINGS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareDesfireCardAccessCredentialShowFullCardUid?: boolean;

  // EACCESS_KEY SETTINGS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  ekeyAccessCredentialMovileAppIOSURL?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  ekeyAccessCredentialMovileAppAndroidURL?: string;

  // CARDOSACCESS SETTINGS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  cardOSAccessV2PluginURL?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  cardOSAccessV2PluginIsACR?: boolean;

  // NET CARD ENCODER SETTINGS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  netCardEncoderPluginURL?: string;
}
