import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiProperty } from '@nestjs/swagger';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PostSubSpaceDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  spaceId: number;

  @ApiProperty({
    enum: SUB_SPACE_ENTITY_TYPE_ENUM,
    example: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
  })
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type: SUB_SPACE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    example: 'Default',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    example: 'It is a default sub-space',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: Boolean,
    example: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createDefaultLockSlot?: boolean;
}
