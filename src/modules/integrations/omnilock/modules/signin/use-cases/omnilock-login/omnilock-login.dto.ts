import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockLoginDto {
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

  @ApiProperty({
    description: 'Username',
    example: '1234567890',
  })
  @IsString()
  username: string;

  @ApiProperty({
    description: 'Password',
    example: '1234567890',
  })
  @IsString()
  password: string;
}

export interface OmnilockLoginResponseDto
  extends OmnilockHttpClientResponseDto {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
}

// Success response example:
/*
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIxMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    "token_type": "bearer",
    "expires_in": 3600,
    "scope": "all"
}
*/
