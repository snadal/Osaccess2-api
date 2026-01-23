import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export class CreateMethodDto {
  // @IsOptional()
  // @Type(() => Number)
  // @IsNumber()
  // userCreatorId?: number;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  permissionId: number;

  @ApiProperty({
    enum: METHOD_ENTITY_TYPE_ENUM,
  })
  @IsEnum(METHOD_ENTITY_TYPE_ENUM)
  type: METHOD_ENTITY_TYPE_ENUM;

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
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  invalidatePreviousMethods?: boolean;
}
