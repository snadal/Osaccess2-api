import { IsOptional, IsEnum, IsNumber, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostSpaceDto {
  @Type(() => Number)
  @IsNumber()
  zoneId: number;

  @Type(() => Number)
  @IsNumber()
  floorId: number;

  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}
