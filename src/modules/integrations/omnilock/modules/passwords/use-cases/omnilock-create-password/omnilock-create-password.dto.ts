import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockCreatePasswordDto {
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
    description: 'Password ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

  // The numerical code to be sent to the lock, which can only contain numbers.
  @ApiProperty({
    description: 'Password',
    example: '1234567890',
  })
  @IsString()
  password: string;

  @ApiPropertyOptional({
    description: 'Name',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Start date',
    example: '2021-01-01',
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    description: 'End date',
    example: '2021-01-01',
  })
  @IsString()
  endDate: string;

  // 1.Adding via bluetooth (default). 2.Adding via gateway.
  @ApiPropertyOptional({
    description: 'Type',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;

  @ApiPropertyOptional({
    description: 'Reference',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  reference?: string;
}

export interface OmnilockCreatePasswordResponseDto
  extends OmnilockHttpClientResponseDto {
  passID: number;
}

// Success response example:
/*
{
    "passID": 1802609
}
*/
