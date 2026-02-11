import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockSendKeyDto {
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
    description: 'Key ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

  @ApiProperty({
    description: 'User',
    example: '1234567890',
  })
  @IsString()
  user: string;

  @ApiPropertyOptional({
    description: 'Key name',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  keyName?: string;

  @ApiPropertyOptional({
    description: 'Start date',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  startDate?: number;

  @ApiPropertyOptional({
    description: 'End date',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  endDate?: number;

  @ApiPropertyOptional({
    description: 'Details',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  details?: string;

  @ApiPropertyOptional({
    description: 'Remote',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  remote?: boolean;

  @ApiPropertyOptional({
    description: 'Key right',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  keyRight?: boolean;

  @ApiPropertyOptional({
    description: 'Key type',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  keyType?: number;

  @ApiPropertyOptional({
    description: 'Week days',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  weekDays?: string;

  @ApiPropertyOptional({
    description: 'Start day',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  startDay?: number;

  @ApiPropertyOptional({
    description: 'End day',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  endDay?: number;

  @ApiPropertyOptional({
    description: 'Reference',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  reference?: string;
}

export interface OmnilockSendKeyResponseDto
  extends OmnilockHttpClientResponseDto {
  // NOTE: This is the keyId of the GUEST user. Used to delete the key.
  keyId?: number;
}

// Success response example:
/*
{
  "keyId": 10211540,
}
*/
