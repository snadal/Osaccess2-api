import { IsOptional, IsString } from 'class-validator';

export class OmnilockGetLockDetailDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  ID: string;
}

export interface OmnilockGetLockDetailResponseData {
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
