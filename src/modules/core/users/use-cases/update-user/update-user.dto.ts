import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';

export class UpdateUserDto {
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
    enum: USER_ENTITY_ROLE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role?: USER_ENTITY_ROLE_ENUM;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: USER_ENTITY_EXTENSION_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_EXTENSION_ENUM)
  extension?: USER_ENTITY_EXTENSION_ENUM;
}
