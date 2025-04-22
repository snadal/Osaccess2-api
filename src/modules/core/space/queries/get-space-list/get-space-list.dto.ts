import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  SPACE_ENTITY_FIELDS_ENUM,
  SPACE_ENTITY_INCLUDE_ENUM,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetSpaceListDto extends CommonGetListExtendDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SPACE_ENTITY_TYPE_ENUM, { each: true })
  types?: SPACE_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SPACE_ENTITY_FIELDS_ENUM, { each: true })
  fields?: SPACE_ENTITY_FIELDS_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(SPACE_ENTITY_INCLUDE_ENUM, { each: true })
  include?: SPACE_ENTITY_INCLUDE_ENUM[];
}
