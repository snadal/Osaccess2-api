import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUploadGatewayDetailDto {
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
    description: 'Gateway ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  gateway: number;

  @ApiProperty({
    description: 'Model number',
    example: '1234567890',
  })
  @IsString()
  modelNum: string;

  @ApiProperty({
    description: 'Hardware revision',
    example: '1234567890',
  })
  @IsString()
  hardwareRevision: string;

  @ApiProperty({
    description: 'Firmware revision',
    example: '1234567890',
  })
  @IsString()
  firmwareRevision: string;

  @ApiProperty({
    description: 'Network name',
    example: '1234567890',
  })
  @IsString()
  networkName: string;
}

export type OmnilockUploadGatewayDetailResponseDto =
  OmnilockHttpClientResponseDto;

// Success response example:
