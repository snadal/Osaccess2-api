import { IsOptional, IsString } from 'class-validator';

export class PostOmnilockLockInitializeDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  data: string;

  @IsOptional()
  @IsString()
  alias: string;
}
