import { IsOptional, IsString } from 'class-validator';

export class OmnilockUnlockLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  ID: string;
}

export interface OmnilockUnlockLockResponseData {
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
