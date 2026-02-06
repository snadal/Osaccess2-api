import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockDeleteCardDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  ID: number;

  @Type(() => Number)
  @IsNumber()
  card: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export interface OmnilockDeleteCardResponseDto {
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// Example response
/*
{
    "errcode": 0,
    "errmsg": "none error message",
    "description": "Success, none error message received"
}
*/
