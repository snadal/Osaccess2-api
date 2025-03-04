import { IsOptional, IsString } from 'class-validator';

export class GetLockSlotDto {
  @IsString()
  @IsOptional()
  id?: string;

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
