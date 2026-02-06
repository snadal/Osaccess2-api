import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockListGatewaysDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  firstPage?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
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
