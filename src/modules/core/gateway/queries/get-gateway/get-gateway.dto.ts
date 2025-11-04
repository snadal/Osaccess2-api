import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  COMMON_PAGINATION_SORT_ENUM,
  GATEWAY_ENTITY_FIELDS_ENUM,
  GATEWAY_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetGatewayDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ID of the gateway',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'MAC address of the gateway',
  })
  @IsOptional()
  @IsString()
  macAddress?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Name of the gateway',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Filter by active status',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: GATEWAY_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
    description: 'Fields to include in the response',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(GATEWAY_ENTITY_FIELDS_ENUM, { each: true })
  fields?: GATEWAY_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: COMMON_PAGINATION_SORT_ENUM,
    required: false,
    description: 'Field to sort by',
  })
  @IsOptional()
  @IsEnum(COMMON_PAGINATION_SORT_ENUM)
  sort?: COMMON_PAGINATION_SORT_ENUM;

  @ApiProperty({
    enum: GATEWAY_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
    description: 'Relations to include in the response (e.g., gatewaySlot)',
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(GATEWAY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: GATEWAY_ENTITY_INCLUDE_ENUM[];
}
