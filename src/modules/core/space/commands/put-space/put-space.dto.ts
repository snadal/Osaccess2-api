import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class PutSpaceDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ID del espacio (solo para identificación)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Estado activo del espacio',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: SPACE_ENTITY_TYPE_ENUM,
    required: false,
    description: 'Tipo de espacio',
    example: SPACE_ENTITY_TYPE_ENUM.ROOM,
  })
  @IsOptional()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type?: SPACE_ENTITY_TYPE_ENUM;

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
    description: 'Indica si el espacio es favorito',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isFavorite?: boolean;
}
