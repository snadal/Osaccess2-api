import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockGetKeyDto {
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

export interface OmnilockGetKeyResponseDto {
  errcode?: number;
  errmsg?: string;
  description?: string;
}
