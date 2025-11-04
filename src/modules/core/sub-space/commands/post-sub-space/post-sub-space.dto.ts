import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';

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
}
