import { Transform } from 'class-transformer';

import { IsNumber, IsOptional, IsString } from 'class-validator';
import { CommonPaginationDto } from 'src/modules/core/common/dto-extend/common-pagination.dto';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';
export class GetGatewayListDto extends CommonPaginationDto {
  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToStringArray(value))
  //@IsEnum(GATEWAY_ENTITY_INCLUDE_ENUM, { each: true })
  include?: string[];
}
