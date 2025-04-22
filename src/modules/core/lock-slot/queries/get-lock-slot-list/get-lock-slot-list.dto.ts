import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min, IsUUID } from 'class-validator';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetLockSlotListDto extends CommonGetListExtendDto {

  @IsOptional()
  @IsUUID()
  lockIds?: string;

  @IsOptional()
  @IsUUID()
  subSpaceId?: string;

  @IsOptional()
  @IsString()
  name?: string;
}
