import { IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiProperty } from '@nestjs/swagger';

export class PostBlockDto {
  @ApiProperty({
    enum: BLOCK_ENTITY_TYPE_ENUM,
    example: BLOCK_ENTITY_TYPE_ENUM.FLOOR,
  })
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  type: BLOCK_ENTITY_TYPE_ENUM;

  // This is optional because it is not required for zone type.
  @ApiProperty({
    type: Number,
    required: false,
    example: 'F1',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  index?: number;

  @ApiProperty({
    type: String,
    example: 'Floor 1',
  })
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: false,
    example: 'This is a floor',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
