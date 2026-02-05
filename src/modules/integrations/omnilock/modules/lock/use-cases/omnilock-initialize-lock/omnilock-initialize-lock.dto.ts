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

  @IsString()
  alias: string;
}

export interface OmnilockInitializeLockResponseData {
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };
}
