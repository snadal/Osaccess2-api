import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockCreateUserDto {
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

export interface OmnilockCreateUserResponseDto
  extends OmnilockHttpClientResponseDto {
  username?: string;
}

// Success response example:

// Error response example:
/*
{
  "errcode": 30003,
  "errmsg": "existing registered users",
  "description": "user already exists"
}
*/
