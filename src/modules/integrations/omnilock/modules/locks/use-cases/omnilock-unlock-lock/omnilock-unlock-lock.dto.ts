import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUnlockLockDto {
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

export type OmnilockUnlockLockResponseDto = OmnilockHttpClientResponseDto;

// Success response example:
/*
{
  "errcode": 0,
  "errmsg": "none error message",
  "description": "Success, none error message received"
}
*/
