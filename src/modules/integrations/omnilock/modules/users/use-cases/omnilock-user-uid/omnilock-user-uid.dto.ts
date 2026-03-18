import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUserUidDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '0BVlMEW0YH6TotYWwwK7LKxELeSr6kyP8Zu',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock client secret',
    example: 'yV891Qzy3p9d98aPzjz7sAd3dMpjb1EWrZE',
  })
  @IsOptional()
  @IsString()
  clientSecret?: string;

  @ApiPropertyOptional({
    description: 'Omnilock token',
    example: 'fa4c321dac97cd4f2c6ca64fb0af359f62743ac3b778e6627e1a8b6d031f95e1',
  })
  @IsOptional()
  @IsString()
  token?: string;
}

export interface OmnilockUserUidResponseDto
  extends OmnilockHttpClientResponseDto {
  uid?: string;
}

// Success response example:
/*
{
  "uid": "1234567890"
}
*/
