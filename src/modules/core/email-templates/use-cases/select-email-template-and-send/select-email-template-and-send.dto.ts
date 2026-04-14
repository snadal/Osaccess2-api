import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { LANG_ENUM } from 'src/lib/constants/entity-enum.constant';

import {
  EMAIL_TEMPLATE_ACTION_ENUM,
  EMAIL_TEMPLATE_EXTENSION_ENUM,
} from '../../entities/email-template.entity';

/**
 * DTO for email template selection middleware.
 *
 * Selects template based on extension, action, optional language and version.
 * Validates params against template schema before returning.
 */
export class SelectEmailTemplateAndSendDto {
  @ApiPropertyOptional({
    description:
      'Email language (optional - if not provided, selects any available template)',
    enum: LANG_ENUM,
    example: LANG_ENUM.SPANISH,
  })
  @IsOptional()
  @IsEnum(LANG_ENUM)
  language?: LANG_ENUM;

  @ApiProperty({
    description: 'Email extension/context (STAFF, HOTEL, SYSTEM)',
    enum: EMAIL_TEMPLATE_EXTENSION_ENUM,
    example: EMAIL_TEMPLATE_EXTENSION_ENUM.STAFF,
  })
  @IsEnum(EMAIL_TEMPLATE_EXTENSION_ENUM)
  extension: EMAIL_TEMPLATE_EXTENSION_ENUM;

  @ApiProperty({
    description: 'Email action type (SEND_PIN_CODES, SEND_MOBILE_ACCESS_KEYS)',
    enum: EMAIL_TEMPLATE_ACTION_ENUM,
    example: EMAIL_TEMPLATE_ACTION_ENUM.SEND_PIN_CODES,
  })
  @IsEnum(EMAIL_TEMPLATE_ACTION_ENUM)
  action: EMAIL_TEMPLATE_ACTION_ENUM;

  @ApiPropertyOptional({
    description: 'Optional template version',
    example: '1',
  })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiProperty({
    description: 'Parameters for template rendering',
    example: {
      hotelName: 'Hotel Example',
      roomNumber: '101',
      passcode: '1234',
    },
  })
  @IsObject()
  params: Record<string, any>;

  @ApiPropertyOptional({
    description:
      'Recipient email address (optional if only selecting template)',
    example: 'usuario@example.com',
  })
  @IsOptional()
  @IsEmail()
  to?: string;
}
