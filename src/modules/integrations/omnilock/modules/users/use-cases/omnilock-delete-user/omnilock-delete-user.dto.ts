import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockDeleteUserDto {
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
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Username to delete',
    example: 'danielbarretob-user-2',
  })
  @IsString()
  username: string;
}

export interface OmnilockDeleteUserResponseDto
  extends OmnilockHttpClientResponseDto {
  username?: string;
}
