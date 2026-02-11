import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockCreateCardDto {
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
    description: 'Lock ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  lockId: number;

  @ApiProperty({
    description: 'Card number',
    example: 1234567890,
  })
  @Type(() => Number)
  @IsNumber()
  cardNumber: number;

  @ApiPropertyOptional({
    description: 'Card name',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  cardName?: string;

  @ApiProperty({
    description: 'Start date',
    example: '2021-01-01',
  })
  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  @ApiPropertyOptional({
    description: 'Type',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export interface OmnilockCreateCardResponseDto
  extends OmnilockHttpClientResponseDto {
  cardId?: number;
}

// Success response example:
/*
{
    "cardId": 1802609
}
*/
