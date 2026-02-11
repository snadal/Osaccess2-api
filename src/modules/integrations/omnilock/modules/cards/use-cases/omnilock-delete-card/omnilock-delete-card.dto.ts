import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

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

export type OmnilockDeleteCardResponseDto = OmnilockHttpClientResponseDto;

// Success response example:
/*
{
    "errcode": 0,
    "errmsg": "none error message",
    "description": "Success, none error message received"
}
*/
