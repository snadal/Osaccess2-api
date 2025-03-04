import { IsEnum, IsOptional, IsString } from 'class-validator';

export class GetUserListDto {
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

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;

  @IsOptional()
  @IsEnum(['createdAt', 'updatedAt', 'status'])
  sort?: 'createdAt' | 'updatedAt' | 'status';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}
