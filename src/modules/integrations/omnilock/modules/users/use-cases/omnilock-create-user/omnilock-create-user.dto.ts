import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockCreateUserDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  username: string;

  @IsString()
  password: string;
}

export interface OmnilockCreateUserResponseDto
  extends OmnilockHttpClientResponseDto {
  username?: string;
}

// Success response example:
