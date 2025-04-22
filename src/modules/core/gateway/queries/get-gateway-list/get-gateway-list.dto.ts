import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetGatewayListDto  extends CommonGetListExtendDto{


  @IsOptional()
  @IsString()
  name?: string;

}
