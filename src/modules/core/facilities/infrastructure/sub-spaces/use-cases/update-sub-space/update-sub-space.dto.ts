import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';

export class UpdateSubSpaceDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    enum: SUB_SPACE_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type?: SUB_SPACE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  spaceId?: number;
}
