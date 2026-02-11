import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetLockDateDto {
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

export interface OmnilockGetLockDateResponseDto
  extends OmnilockHttpClientResponseDto {
  date?: number;
}

// Success response example:
/*
{
  "date": 1770805191000
}
*/
