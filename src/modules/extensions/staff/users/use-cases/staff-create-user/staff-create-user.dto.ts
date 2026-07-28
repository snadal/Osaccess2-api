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
      'When true, sends the welcome credentials email if the password is auto-generated. Defaults to false (no email). Opt in for interactive UI creates. Ignored when fromMigration is true.',
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  sendCredentialsEmail?: boolean;

  // Migración OSA1→OSA2: ver StaffCreateUserUseCase (hash bcrypt sin re-hashear)
  @ApiPropertyOptional({
    description:
      'OSA1→OSA2 migration: `password` must be the existing bcrypt hash ($2a$/$2b$/$2y$). Stores it without re-hashing, forces hasOSAccessAccount, never sends email.',
    type: Boolean,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  fromMigration?: boolean;
}
