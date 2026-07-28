import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class StaffCreateUserDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  roleId?: number;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  accessSchedulerId?: number;

  @ApiProperty({
    type: String,
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiPropertyOptional({
    description:
      'Optional access-profileId to assign to the staff user (for infrastructure access-policies).',
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  accessProfileId?: number;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  hasOSAccessAccount?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @IsBoolean()
  hasUpkeyAccount?: boolean;

  @ApiPropertyOptional({
    description:
      'When true, sends the welcome credentials email if the password is auto-generated. Defaults to false (no email). Opt in for interactive UI creates.',
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  sendCredentialsEmail?: boolean;
}
