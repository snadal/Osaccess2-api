import { IsOptional, IsString } from 'class-validator';

export class OmnilockListLocksDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  firstPage?: string;

  @IsOptional()
  @IsString()
  itemsPerPage?: string;
}

export interface OmnilockListLocksResponseData {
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
