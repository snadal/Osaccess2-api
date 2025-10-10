import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsUrl,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Transform } from 'class-transformer';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PutExtensionSettingsDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  // HOTEL SETTINGS
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInDefaultReservationDays?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckInTime?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  hotelManagementCheckInDefaultReservationCheckOutTime?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hotelManagementCheckInShowPasscodesAfterGenerate?: boolean;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  hotelManagementCheckInGuestDigitsForPasscode?: number;

  // STAFF SETTINGS
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffManagementMemberDigitsForPasscode?: number;

  // MIFARE CLASSIC CARD SETTINGS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareClassicCardMethodShowFullCardUid?: boolean;

  // MIFARE DESFIRE CARD SETTINGS
  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  mifareDesfireCardMethodShowFullCardUid?: boolean;

  // EKEY SETTINGS
  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  ekeyMethodMovileAppIOSURL?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUrl()
  ekeyMethodMovileAppAndroidURL?: string;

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

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;
}
