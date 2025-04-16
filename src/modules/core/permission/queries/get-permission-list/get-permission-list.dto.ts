import { IsOptional, IsString } from 'class-validator';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetPermissionDto extends CommonGetListExtendDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  fields?: string;

  @IsString()
  @IsOptional()
  include?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
