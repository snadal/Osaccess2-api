import { Transform } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsUrl,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostExtensionSettingsDto {
  // HOTEL SETTINGS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInDefaultReservationDays?: number;

  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckInTime?: string;

  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckOutTime?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelManagementCheckInShowPasscodesAfterGenerate?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInGuestDigitsForPasscode?: number;

  // STAFF SETTINGS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffManagementMemberDigitsForPasscode?: number;

  // MIFARE CLASSIC CARD SETTINGS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareClassicCardMethodShowFullCardUid?: boolean;

  // MIFARE DESFIRE CARD SETTINGS
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareDesfireCardMethodShowFullCardUid?: boolean;

  // EKEY SETTINGS
  @IsOptional()
  @IsUrl()
  ekeyMethodMovileAppIOSURL?: string;

  @IsOptional()
  @IsUrl()
  ekeyMethodMovileAppAndroidURL?: string;

  // CARDOSACCESS SETTINGS
  @IsOptional()
  @IsUrl()
  cardOSAccessV2PluginURL?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  cardOSAccessV2PluginIsACR?: boolean;

  // NET CARD ENCODER SETTINGS
  @IsOptional()
  @IsUrl()
  netCardEncoderPluginURL?: string;
}
