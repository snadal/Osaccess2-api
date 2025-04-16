import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetKeyListDto extends CommonGetListExtendDto {
  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsUUID()
  lockSlotId?: string;


}
