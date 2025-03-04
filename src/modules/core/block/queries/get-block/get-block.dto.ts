import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsArray,
  IsNumber,
} from 'class-validator';
import {
  BLOCK_ENTITY_INCLUDE_ENUM,
  BLOCK_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

export class GetBlockDto {
  // FILTERS.

  @IsOptional()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  id?: number;

  @IsOptional()
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  @IsString()
  type?: BLOCK_ENTITY_TYPE_ENUM;

  @IsOptional()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  index?: number;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  status?: string;

  // OPTIONS.

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map(v => v.trim()) : value,
  )
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map(v => v.trim()) : value,
  )
  @IsArray()
  @IsString({ each: true })
  include?: BLOCK_ENTITY_INCLUDE_ENUM[];
}
