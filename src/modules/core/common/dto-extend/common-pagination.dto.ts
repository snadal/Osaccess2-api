import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class CommonPaginationDto {
  @ApiProperty({
    type: Number,
    required: false,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @IsNumber()
  page?: number;

  @ApiProperty({
    type: Number,
    required: false,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string; // Not implemented yet.

  @ApiProperty({
    type: String,
    required: false,
    example: COMMON_PAGINATION_SORT_ENUM.ID,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiProperty({
    enum: COMMON_PAGINATION_ORDER_ENUM,
    required: false,
    example: COMMON_PAGINATION_ORDER_ENUM.ASC,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_ORDER_ENUM)
  order?: COMMON_PAGINATION_ORDER_ENUM;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtStart?: Date;

  @ApiProperty({
    type: Date,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtEnd?: Date;
}

export class CommonPaginationResponseDto {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
  resource: string;
}
