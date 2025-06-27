import {
  IsEnum,
  IsNumber,
  IsString,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { ApiProperty } from '@nestjs/swagger';

export class PostSpaceDto {
  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  floorId: number;

  @ApiProperty({
    enum: SPACE_ENTITY_TYPE_ENUM,
  })
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: Number,
  })
  @Type(() => Number)
  @IsNumber()
  code: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createDefaultSubSpace?: boolean;
}
