import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  SPACE_TAG_ENTITY_FIELDS_ENUM,
  SPACE_TAG_ENTITY_INCLUDE_ENUM,
  SPACE_TAG_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';

export class GetSpaceTagListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsEnum(SPACE_TAG_ENTITY_TYPE_ENUM)
  types?: SPACE_TAG_ENTITY_TYPE_ENUM;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_TAG_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_TAG_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsArray()
  @IsEnum(SPACE_TAG_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SPACE_TAG_ENTITY_INCLUDE_ENUM[];
}
