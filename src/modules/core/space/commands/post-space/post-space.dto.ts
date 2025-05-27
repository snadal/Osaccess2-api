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
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  zoneId: number;

  @ApiProperty({
    type: Number,
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  floorId: number;

  @ApiProperty({
    enum: SPACE_ENTITY_TYPE_ENUM,
    example: SPACE_ENTITY_TYPE_ENUM.ROOM,
  })
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    example: '201',
  })
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'Grand room',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  createDefaultSubSpace?: boolean;
}
