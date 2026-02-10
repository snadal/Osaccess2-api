import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockDeleteKeyDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  key: number;
}

export interface OmnilockDeleteKeyResponseDto {
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// Success response example:
/*
{
  "errcode": 0,
  "errmsg": "none error message",
  "description": "Success, none error message received"
}
*/
