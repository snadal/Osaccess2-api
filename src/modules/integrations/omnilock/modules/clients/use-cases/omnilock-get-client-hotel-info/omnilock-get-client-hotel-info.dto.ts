import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetClientHotelInfoDto {
  @ApiPropertyOptional({
    description: 'Omnilock service URL',
    example: 'https://api.omnilock.com',
  })
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock client secret',
    example: '1234567890',
  })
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
