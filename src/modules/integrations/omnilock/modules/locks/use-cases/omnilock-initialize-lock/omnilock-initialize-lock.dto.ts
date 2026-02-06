import { IsOptional, IsString } from 'class-validator';

export class OmnilockInitializeLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  data: string;

  @IsOptional()
  @IsString()
  alias?: string;
}

export interface OmnilockInitializeLockResponseDto {
  lockId?: number;
}
