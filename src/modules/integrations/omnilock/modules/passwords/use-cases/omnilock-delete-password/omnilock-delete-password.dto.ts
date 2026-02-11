import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockDeletePasswordDto {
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
  @Type(() => Number)
  @IsNumber()
  passID: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export interface OmnilockDeletePasswordResponseDto
  extends OmnilockHttpClientResponseDto {
  message: string;
}

// Success response example:
/*
{
    "message": "Password deleted successfully"
}
*/
