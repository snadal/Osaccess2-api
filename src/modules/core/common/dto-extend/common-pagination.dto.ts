import { Type, Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsNumber,
  IsDate,
  Min,
  IsString,
} from 'class-validator';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class CommonPaginationDto {
  // @IsOptional()
  // @Transform(({ value }) => CTU.transformToNumberArray(value))
  // @IsNumber({}, { each: true })
  // ids?: number[];

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @IsOptional()
  @IsEnum(COMMON_PAGINATION_ORDER_ENUM)
  order?: COMMON_PAGINATION_ORDER_ENUM;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  createdAtStart?: Date;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToDate(value))
  @IsDate()
  createdAtEnd?: Date;
}
