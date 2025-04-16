import { Transform } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  KEY_ENTITY_INCLUDE_ENUM,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetKeyListDto extends CommonGetListExtendDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(METHOD_ENTITY_TYPE_ENUM, { each: true })
  types?: METHOD_ENTITY_TYPE_ENUM[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  values?: string[];

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  @IsEnum(KEY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: KEY_ENTITY_INCLUDE_ENUM[];
}
