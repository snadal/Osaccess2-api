import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  FLOOR_ENTITY_FIELDS_ENUM,
  FLOOR_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetFloorListDto extends CommonPaginationDto {
  @ApiProperty({
    type: [Number],
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiProperty({
    type: String,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: FLOOR_ENTITY_FIELDS_ENUM,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_FIELDS_ENUM, { each: true })
  fields?: FLOOR_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: FLOOR_ENTITY_INCLUDE_ENUM,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_INCLUDE_ENUM, { each: true })
  include?: FLOOR_ENTITY_INCLUDE_ENUM[];
}
