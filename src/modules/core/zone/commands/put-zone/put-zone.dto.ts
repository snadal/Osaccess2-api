import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils';

export class PutZoneDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'Zone identifier',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Active state of the zone',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Name of the zone',
    example: 'Zona Principal',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Descripción de la zona',
    example: 'Zona principal del edificio',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Número de construcción',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  buildNo?: number;
}
