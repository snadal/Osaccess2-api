import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
} from 'class-validator';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

export class PostSpaceDto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  @IsNotEmpty()
  zoneId: number;

  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  @IsNotEmpty()
  floorId: number;
}
