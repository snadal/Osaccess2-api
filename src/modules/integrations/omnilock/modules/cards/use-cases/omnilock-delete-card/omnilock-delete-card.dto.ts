import { IsOptional, IsString } from 'class-validator';

export class OmnilockDeleteCardDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  ID: string;

  @IsOptional()
  @IsString()
  card: string;

  @IsOptional()
  @IsString()
  type: string;
}

export interface OmnilockDeleteCardResponseDto {
  // Success response
  errcode?: number; // 0 on success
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
