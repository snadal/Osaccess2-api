import { IsOptional, IsString } from 'class-validator';

export class GetPermissionDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  fields?: string;

  @IsString()
  @IsOptional()
  include?: string;
}
