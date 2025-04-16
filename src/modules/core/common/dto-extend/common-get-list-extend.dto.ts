import { Type, Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsNumber, IsDate } from 'class-validator';
import {
  COMMON_GET_LIST_ORDER_ENUM,
  COMMON_GET_LIST_SORT_ENUM,
} from 'src/lib/constants/enum.constant';

export class CommonGetListExtendDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_SORT_ENUM)
  sort?: COMMON_GET_LIST_SORT_ENUM;

  @IsOptional()
  @IsEnum(COMMON_GET_LIST_ORDER_ENUM)
  order?: COMMON_GET_LIST_ORDER_ENUM;


  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate({ message: 'startDate must be a valid ISO date string' })
  startDate?: Date;

  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : undefined))
  @IsDate({ message: 'endDate must be a valid ISO date string' })
  endDate?: Date;
}
