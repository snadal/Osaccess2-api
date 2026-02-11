import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockDeletePasswordDto {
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
    description: 'Password ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  passID: number;

  @ApiPropertyOptional({
    description: 'Type',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  type?: number;
}

export interface OmnilockDeletePasswordResponseDto
  extends OmnilockHttpClientResponseDto {
  message: string;
}

// Success response example:
/*
{
    "message": "Password deleted successfully"
}
*/
