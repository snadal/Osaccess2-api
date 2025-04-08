import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CommonGetListExtendDto } from 'src/modules/core/common/dto-extend/common-get-list-extend.dto';

export class GetUserListDto extends CommonGetListExtendDto{
  @IsOptional()
  @IsEnum(['active', 'inactive', 'all'])
  status?: 'active' | 'inactive';

  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsString()
  fields?: string;

  @IsOptional()
  @IsEnum(['true', 'false'])
  avoidNull?: 'true' | 'false';

  @IsOptional()
  @IsString()
  include?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
