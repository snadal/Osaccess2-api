import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUserUidDto {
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

  @ApiPropertyOptional({
    description: 'Omnilock access token',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  token?: string;
}

export interface OmnilockUserUidResponseDto
  extends OmnilockHttpClientResponseDto {
  uid?: number;
}

// Success response example:
/*
{
  "uid": 15175773
}
*/
