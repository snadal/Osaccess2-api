import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostEmailTemplateDto {
  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isCustom?: boolean;

  @ApiProperty({
    type: String,
  })
  @IsString()
  reference: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  userType: string; // hotelGuest, Staff, Admin, residenceOwner...

  @ApiProperty({
    type: String,
  })
  @IsString()
  category: string; // passcode, ekey, wallet, notification...

  @ApiProperty({
    type: String,
  })
  @IsString()
  language: string; // es, en, fr, de...

  @ApiProperty({
    type: String,
  })
  @IsString()
  name: string; // Hotel Guest Passcode, Residence Owner Wallet...

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  subject: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  body: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  version: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isDefault?: boolean;
}
