import { Transform } from 'class-transformer';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostTenantDto {
  @IsString()
  name: string;

  @IsString()
  subdomain: string;

  @IsString()
  masterUserName: string;

  @IsString()
  masterUserEmail: string;

  @IsString()
  masterUserPassword: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  @IsString()
  adminUserPassword: string;

  @IsString()
  timeZone: string;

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

  // CARDOSACCESS

  @IsOptional()
  @IsString()
  cardOSAccessURL?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isCardOSAccessACR: boolean;

  // EXTENSIONS

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasStaffExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasHotelExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareClassicCardExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareDesfireCardExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPasscodeExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEkeyExtension?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWalletExtension?: boolean;

  // SETTINGS

  @IsOptional()
  @IsString()
  preferredLanguage?: string;

  @IsOptional()
  @IsString()
  movileAppIOSURL?: string;

  @IsOptional()
  @IsString()
  movileAppAndroidURL?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  defaultReservationDays?: number;

  @IsOptional()
  @IsString()
  defaultReservationCheckInTime?: string;

  @IsOptional()
  @IsString()
  defaultReservationCheckOutTime?: string;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  digitsForRoomSpaceCodes?: number;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffDigitsForCustomPasscodes?: number;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  guestDigitsForCustomPasscodes?: number;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  showPasscodesAfterGenerate?: boolean;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  showFullCardUid?: boolean;

  @IsOptional()
  @IsString()
  apiKey?: string;
}
