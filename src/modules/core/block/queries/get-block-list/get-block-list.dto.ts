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
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
  COMMON_GET_LIST_STATUS_ENUM,
} from 'src/lib/constants/enum.constant';

export class GetBlockListDto {
  // FILTERS.

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map(val => Number(val.trim()))
          .filter(val => !isNaN(val))
      : value,
  )
  @IsArray()
  @IsNumber({}, { each: true })
  id?: number[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map(v => v.trim()) : value,
  )
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM, { each: true })
  type?: BLOCK_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map(val => Number(val.trim()))
          .filter(val => !isNaN(val))
      : value,
  )
  @IsArray()
  @IsNumber({}, { each: true })
  index?: number[];

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_STATUS_ENUM)
  status?: COMMON_GET_LIST_STATUS_ENUM;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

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

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_SORT_ENUM)
  sort?: COMMON_GET_LIST_SORT_ENUM;

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_ORDER_ENUM)
  order?: COMMON_GET_LIST_ORDER_ENUM;

  @IsOptional()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  limit?: number;

  @IsOptional()
  @Transform(({ value }) => {
    const num = Number(value);
    return isNaN(num) ? value : num;
  })
  @IsNumber()
  page?: number;
}
