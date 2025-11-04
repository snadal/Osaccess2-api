import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  PERMISSION_ENTITY_FIELDS_ENUM,
  PERMISSION_ENTITY_INCLUDE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetPermissionListDto extends CommonPaginationDto {
  @ApiProperty({
    type: Number,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: PERMISSION_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PERMISSION_ENTITY_FIELDS_ENUM, { each: true })
  fields?: PERMISSION_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: PERMISSION_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(PERMISSION_ENTITY_INCLUDE_ENUM, { each: true })
  include?: PERMISSION_ENTITY_INCLUDE_ENUM[];
}
