import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class OmnilockRenameLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsNotEmpty()
  @IsString()
  ID: string;

  @IsNotEmpty()
  @IsString()
  name: string;
}

export interface OmnilockRenameLockResponseData {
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
