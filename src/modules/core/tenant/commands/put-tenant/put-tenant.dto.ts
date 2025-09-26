import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { TimeZone } from 'src/lib/constants/time-zones.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { ApiProperty } from '@nestjs/swagger';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';

export class PutTenantDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  subdomain?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  masterUserName?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  masterUserEmail?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  masterUserPassword?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  adminUserName?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  adminUserEmail?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  adminUserPassword?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEnum(TimeZone)
  timeZone?: TimeZone;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEnum(LANG_ENUM)
  apiKey?: string;

  // OMNILOCK

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  omnilockId?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockUsername?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  omnilockPassword?: string;

  // CARDOSACCESS

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  cardOSAccessURL?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isCardOSAccessACR?: boolean;

  // EXTENSIONS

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
  hasHotelExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOfficeExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareClassicCardExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareDesfireCardExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPasscodeExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEkeyExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de wallet',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWalletExtension?: boolean;

  // METHOD EXTENSIONS

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de método Mifare Classic',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareClassicCardMethodExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de método Mifare Desfire',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMifareDesfireCardMethodExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de método de códigos de acceso',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasPasscodeMethodExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de método ekey',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEkeyMethodExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de método wallet',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWalletMethodExtension?: boolean;

  // NOTIFICATIONS EXTENSIONS

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de notificaciones por email',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasEmailNotificationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de notificaciones por WhatsApp',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasWhatsappNotificationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de notificaciones por SMS',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasSMSNotificationExtension?: boolean;

  // PLUGINS EXTENSIONS

  @ApiProperty({
    type: Boolean,
    required: false,
    description:
      'Si tiene extensión de plugin de plantillas de email personalizadas',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCustomEmailTemplatesPluginExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de plugin CardOSAccess V2',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCardOSAccessV2PluginExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de plugin NetEncoder',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasNetEncoderPluginExtension?: boolean;

  // PMS EXTENSIONS

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de integración PMS Mews',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasMewsPmsIntegrationExtension?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Si tiene extensión de integración PMS CloudBeds',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasCloudBedsPmsIntegrationExtension?: boolean;

  // SETTINGS

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEnum(LANG_ENUM)
  preferredLanguage?: LANG_ENUM;

  @ApiProperty({
    type: String,
    required: false,
    description: 'URL de la app móvil iOS',
  })
  @IsOptional()
  @IsString()
  movileAppIOSURL?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'URL de la app móvil Android',
  })
  @IsOptional()
  @IsString()
  movileAppAndroidURL?: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  defaultReservationDays?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  defaultReservationCheckInTime?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  defaultReservationCheckOutTime?: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  digitsForRoomSpaceCodes?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  staffDigitsForCustomPasscodes?: number;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumber(value))
  @IsNumber()
  guestDigitsForCustomPasscodes?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  showPasscodesAfterGenerate?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  showFullCardUid?: boolean;
}
