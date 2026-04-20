import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from '../../entities/email-template.entity';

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
    enum: EMAIL_TEMPLATE_EXTENSION_ENUM,
  })
  @IsEnum(EMAIL_TEMPLATE_EXTENSION_ENUM)
  extension: EMAIL_TEMPLATE_EXTENSION_ENUM;

  @ApiProperty({
    enum: EMAIL_TEMPLATE_ACTION_ENUM,
  })
  @IsEnum(EMAIL_TEMPLATE_ACTION_ENUM)
  action: EMAIL_TEMPLATE_ACTION_ENUM;

  @ApiProperty({
    enum: LANG_ENUM,
  })
  @IsEnum(LANG_ENUM)
  language: LANG_ENUM;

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
