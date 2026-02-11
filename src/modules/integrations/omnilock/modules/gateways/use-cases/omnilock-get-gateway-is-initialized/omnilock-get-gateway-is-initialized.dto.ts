import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetGatewayIsInitializedDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  MAC: string;
}

export interface OmnilockGetGatewayIsInitializedResponseDto
  extends OmnilockHttpClientResponseDto {
  gatewayId?: number;
}

// Success response example:
/*
{
  "gatewayId": 780762
}
*/
