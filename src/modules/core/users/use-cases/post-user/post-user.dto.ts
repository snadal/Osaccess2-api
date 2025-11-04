import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';

// Administrator, delegate, and auditor users must specify their name, email, and password.
// Guest users only need to specify the guest role.

export class PostUserDto {
  @ApiProperty({
    enum: USER_ENTITY_EXTENSION_ENUM,
    isArray: true,
    required: false,
    example: USER_ENTITY_EXTENSION_ENUM.HOTEL_MANAGEMENT,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_EXTENSION_ENUM)
  extension?: USER_ENTITY_EXTENSION_ENUM;

  @ApiProperty({
    enum: USER_ENTITY_ROLE_ENUM,
    isArray: true,
    required: false,
    example: USER_ENTITY_ROLE_ENUM.ADMIN,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role?: USER_ENTITY_ROLE_ENUM;

  @ApiProperty({
    type: String,
    required: true,
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'john.doe@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    type: String,
    required: false,
    example: '123456',
  })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  hasOSAccessAccount?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  hasUpkeyAccount?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  hasRentandpassAccount?: boolean;
}
