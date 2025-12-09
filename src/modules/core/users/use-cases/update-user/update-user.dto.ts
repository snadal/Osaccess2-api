import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class UpdateUserDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    enum: USER_ENTITY_ROLE_ENUM,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role?: USER_ENTITY_ROLE_ENUM;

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
    enum: USER_ENTITY_EXTENSION_ENUM,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_EXTENSION_ENUM)
  extension?: USER_ENTITY_EXTENSION_ENUM;

  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  accessGroupId?: number;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasOSAccessAccount?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasUpkeyAccount?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  hasRentandpassAccount?: boolean;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  omnilockUsername?: string;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  omnilockPassword?: string;
}
