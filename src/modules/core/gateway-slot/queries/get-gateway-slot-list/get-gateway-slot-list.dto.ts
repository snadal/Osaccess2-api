import { IsOptional, IsString, IsUUID, IsNumber, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';
import { ClassTransformerUtils as CTU } from 'src/lib/utils/class-transformer/class-transformer.utils';

export class GetGatewaySlotListDto extends CommonGetListExtendDto {

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => CTU.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  gatewayId?: number;
}
