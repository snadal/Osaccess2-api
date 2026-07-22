import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';

export enum COMMON_PAGINATION_SORT_ENUM {
  ID = 'id',
  NAME = 'name',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  /** Opening / event timestamp (e.g. lock-slot-records). */
  LOCK_DATE = 'lockDate',
}

export enum COMMON_PAGINATION_ORDER_ENUM {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class CommonPaginationDto {
  @ApiProperty({
    type: Number,
    required: false,
    example: 1,
    description: 'Número de página (empezando desde 1)',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @IsNumber()
  page?: number = 1;

  @ApiProperty({
    type: Number,
    required: false,
    example: 10,
    description:
      'Número de elementos por página (-1 = sin paginación, 0 = 0 resultados, >0 = paginado)',
  })
  @IsOptional()
  @Type(() => Number)
  @Max(1000)
  @Min(-1)
  @IsNumber()
  limit?: number = 10;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Término de búsqueda',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    enum: COMMON_PAGINATION_SORT_ENUM,
    required: false,
    example: COMMON_PAGINATION_SORT_ENUM.ID,
    description: 'Campo por el cual ordenar',
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM = COMMON_PAGINATION_SORT_ENUM.ID;

  @ApiProperty({
    enum: COMMON_PAGINATION_ORDER_ENUM,
    required: false,
    example: COMMON_PAGINATION_ORDER_ENUM.ASC,
    description: 'Dirección del ordenamiento',
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_ORDER_ENUM)
  order?: COMMON_PAGINATION_ORDER_ENUM = COMMON_PAGINATION_ORDER_ENUM.ASC;

  @ApiProperty({
    type: Date,
    required: false,
    description: 'Fecha de inicio para filtrar por fecha de creación',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtStart?: Date;

  @ApiProperty({
    type: Date,
    required: false,
    description: 'Fecha de fin para filtrar por fecha de creación',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToDate(value))
  @IsDate()
  createdAtEnd?: Date;
}
