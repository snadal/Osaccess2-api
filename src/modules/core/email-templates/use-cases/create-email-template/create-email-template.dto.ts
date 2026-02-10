import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateEmailTemplateDto {
  @ApiPropertyOptional({
    type: Boolean,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({
    type: String,
  })
  @IsString()
  reference: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  extension: string; // hotelGuest, Staff, Admin, residenceOwner...

  @ApiProperty({
    type: String,
  })
  @IsString()
  action: string; // passcode, ekey, wallet, notification...

  @ApiProperty({
    type: String,
  })
  @IsString()
  language: string; // es, en, fr, de...

  @ApiProperty({
    type: String,
  })
  @IsString()
  version: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  subject: string;

  @ApiProperty({
    type: String,
  })
  @IsString()
  name: string; // Hotel Guest Passcode, Residence Owner Wallet...

  @ApiProperty({
    type: String,
  })
  @IsString()
  body: string;
}

// Definition of EmailTemplate interface
export interface EmailTemplate {
  id?: string;
  reference: string;
  extension?: string;
  action?: string;
  language?: string;
  version?: string;
  subject?: string;
  name?: string;
  body?: string;
  isActive?: boolean;
}
