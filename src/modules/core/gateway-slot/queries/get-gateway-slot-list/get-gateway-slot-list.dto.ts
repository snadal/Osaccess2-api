import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import {
  COMMON_PAGINATION_SORT_ENUM,
  GATEWAY_SLOT_ENTITY_FIELDS_ENUM,
  GATEWAY_SLOT_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { CommonPaginationDto } from 'src/shared/common/dto/common-pagination.dto';
import {
  ClassTransformerUtils,
  ClassTransformerUtils as CTU,
} from 'src/shared/common/utils/class-transformer.utils';

export class GetGatewaySlotListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    enum: COMMON_PAGINATION_SORT_ENUM,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(GATEWAY_SLOT_ENTITY_FIELDS_ENUM, { each: true })
  fields?: GATEWAY_SLOT_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(GATEWAY_SLOT_ENTITY_INCLUDE_ENUM, { each: true })
  include?: GATEWAY_SLOT_ENTITY_INCLUDE_ENUM[];
}
