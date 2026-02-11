import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockDeleteCardDto {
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
    description: 'Card ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

  @ApiProperty({
    description: 'Card number',
    example: 1234567890,
  })
  @Type(() => Number)
  @IsNumber()
  card: number;

  @ApiPropertyOptional({
    description: 'Type',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export type OmnilockDeleteCardResponseDto = OmnilockHttpClientResponseDto;

// Success response example:
/*
{
    "errcode": 0,
    "errmsg": "none error message",
    "description": "Success, none error message received"
}
*/
