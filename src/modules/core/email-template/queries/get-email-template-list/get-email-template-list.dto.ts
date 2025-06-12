import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM,
  EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM,
  EMAIL_TEMPLATE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

export class GetEmailTemplateListDto extends CommonPaginationDto {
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
    enum: EMAIL_TEMPLATE_ENTITY_TYPE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(EMAIL_TEMPLATE_ENTITY_TYPE_ENUM)
  types?: EMAIL_TEMPLATE_ENTITY_TYPE_ENUM;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM[];

  @ApiProperty({
    enum: EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM[];
}
