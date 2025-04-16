import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostSubSpaceDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  spaceId: number;

  @IsEnum(SUB_SPACE_ENTITY_TYPE_ENUM)
  type: SUB_SPACE_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
