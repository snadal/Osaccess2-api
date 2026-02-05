import { IsArray, IsOptional, IsString } from 'class-validator';

export class OmnilockTransferLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  user: string;

  @IsArray()
  IDs: number[];
}

export interface OmnilockTransferLockResponseData {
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
