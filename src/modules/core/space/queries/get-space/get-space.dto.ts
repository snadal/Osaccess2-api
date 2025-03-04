import { IsEnum, IsOptional, IsString } from 'class-validator';

export class GetSpaceDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  @IsEnum(['room', 'common-area'])
  type?: string;

  @IsOptional()
  @IsString()
  name?: string;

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
