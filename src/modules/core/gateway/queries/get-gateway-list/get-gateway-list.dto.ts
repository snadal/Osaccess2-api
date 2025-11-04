import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import {
  COMMON_PAGINATION_SORT_ENUM,
  GATEWAY_ENTITY_FIELDS_ENUM,
  GATEWAY_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetGatewayListDto extends CommonPaginationDto {
  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    enum: GATEWAY_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(GATEWAY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: GATEWAY_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: COMMON_PAGINATION_SORT_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiProperty({
    enum: GATEWAY_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(GATEWAY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: GATEWAY_ENTITY_INCLUDE_ENUM[];
}
