import { IsOptional, IsString, IsNumber, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import {
  ClassTransformerUtils,
  ClassTransformerUtils as CTU,
} from 'src/lib/utils/class-transformer/class-transformer.utils';
import {
  GATEWAY_SLOT_ENTITY_FIELDS_ENUM,
  GATEWAY_SLOT_ENTITY_INCLUDE_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';
import { ApiProperty } from '@nestjs/swagger';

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
    example:
      'GET /gateway-slots?fields=name,description || GET/gateway-slots?fields=name&sort=name&page=1&limit=10',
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
