import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockGetLockDetailDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  ID: number;
}

export interface OmnilockGetLockDetailResponseDto {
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
