import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUnlockLockDto {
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
  ID: number;
}

export type OmnilockUnlockLockResponseDto = OmnilockHttpClientResponseDto;

// Success response example:
/*
{
  "errcode": 0,
  "errmsg": "none error message",
  "description": "Success, none error message received"
}
*/

/* Specific error codes:
{
  "errcode": 30001,
  "errmsg": "Do not have permission",
  "description": "There is no permission for this interface"
}
Este codigo significa que existe una Key en el usuario pero esta fuera del rango de fechas.
*/
