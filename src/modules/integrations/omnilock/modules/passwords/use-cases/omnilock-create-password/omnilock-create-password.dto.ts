import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockCreatePasswordDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  ID: number;

  // The numerical code to be sent to the lock, which can only contain numbers.
  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  // 1.Adding via bluetooth (default). 2.Adding via gateway.
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;

  @IsOptional()
  @IsString()
  reference?: string;
}

export interface OmnilockCreatePasswordResponseDto
  extends OmnilockHttpClientResponseDto {
  passID: number;
}

// Success response example:
/*
{
    "passID": 1802609
}
*/
