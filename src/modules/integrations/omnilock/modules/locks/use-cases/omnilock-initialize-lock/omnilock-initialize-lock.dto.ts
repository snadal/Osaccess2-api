import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockInitializeLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  data: string;

  @IsOptional()
  @IsString()
  alias?: string;
}

export interface OmnilockInitializeLockResponseDto
  extends OmnilockHttpClientResponseDto {
  lockId?: number;
}
