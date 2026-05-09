import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';

export class CreateSubSpaceDto {
  @ApiProperty({
    type: Number,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  spaceId: number;

  @ApiPropertyOptional({
    enum: SUB_SPACE_ENTITY_TYPE_ENUM,
    example: SUB_SPACE_ENTITY_TYPE_ENUM.DEFAULT,
    description:
      'Optional. If not provided, will be DEFAULT if no default exists, otherwise COMPLEMENTARY',
  })
  @IsOptional()
  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type?: SUB_SPACE_ENTITY_TYPE_ENUM;

  @ApiPropertyOptional({
    type: String,
    example: 'Default',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'It is a default sub-space',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
