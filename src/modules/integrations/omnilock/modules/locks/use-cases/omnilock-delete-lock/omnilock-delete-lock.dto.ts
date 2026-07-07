import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockDeleteLockDto {
  @ApiPropertyOptional({
    description: 'Omnilock client ID',
    example: '0BVlMEW0YH6TotYWwwK7LKxELeSr6kyP8Zu',
  })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({
    description: 'Omnilock token',
    example: '5c78d1e02ba34f883ae8bd8540058817ccf03bff0a6b746f8f8a14a338a6e340',
  })
  @IsOptional()
  @IsString()
  token?: string;

  @ApiProperty({
    description: 'Lock ID',
    example: 8301934,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;
}

export type OmnilockDeleteLockResponseDto = OmnilockHttpClientResponseDto;

// Success response example:
/*
{
  "errcode": 0,
  "errmsg": "none error message",
  "description": "Success, none error message received"
}
*/
