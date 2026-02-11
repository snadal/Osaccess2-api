import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetClientHotelInfoDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  clientSecret?: string;
}

export interface OmnilockGetClientHotelInfoResponseDto
  extends OmnilockHttpClientResponseDto {
  hotelInfo?: string;
}

// Success response example:
/*
{
  "hotelInfo": "LTU3LC01NSwtNjMsLTY0LC0zNSwtNjMsLTExMiwtMTA... (truncated)"
}
*/
