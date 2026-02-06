import { IsOptional, IsString } from 'class-validator';

export class OmnilockListGatewaysDto {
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

export interface OmnilockListGatewaysResponseDto {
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
