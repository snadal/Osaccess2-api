import { IsOptional, IsString } from 'class-validator';

export class PostOmnilockLockInitializeDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  data: string;

  @IsString()
  alias: string;
}
