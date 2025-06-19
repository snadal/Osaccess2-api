import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ClassTransformerUtils } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  EMAIL_TEMPLATE_ENTITY_INCLUDE_ENUM,
  EMAIL_TEMPLATE_ENTITY_FIELDS_ENUM,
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
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  reference?: string;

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
