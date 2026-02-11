import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetGatewayIsInitializedDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock token',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Omnilock MAC address',
    example: '00:00:00:00:00:00',
  })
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
