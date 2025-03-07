import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
} from 'class-validator';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostBlockDto {
  @ApiProperty({
    enum: BLOCK_ENTITY_TYPE_ENUM,
    required: true,
    description: 'Type of block entity',
    example: BLOCK_ENTITY_TYPE_ENUM.ZONE,
  })
  @IsNotEmpty()
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  @IsString()
  type: BLOCK_ENTITY_TYPE_ENUM;

  @ApiProperty({
    required: true,
    description: 'Index of block entity',
    example: 1,
    type: Number,
  })
  @IsOptional() // This is optional because it is not required for zone type.
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  index?: number;

  @ApiProperty({
    required: true,
    description: 'Name of block entity',
    example: 'Zone 1',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    required: false,
    description: 'Description of block entity',
    example: 'Description of Zone 1',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  blockNo: number;
}
