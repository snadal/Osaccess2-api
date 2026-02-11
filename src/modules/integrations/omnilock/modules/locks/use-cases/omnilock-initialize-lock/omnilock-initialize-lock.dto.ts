import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockInitializeLockDto {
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
    description: 'Data',
    example: '1234567890',
  })
  @IsString()
  data: string;

  @ApiPropertyOptional({
    description: 'Alias',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  alias?: string;
}

export interface OmnilockInitializeLockResponseDto
  extends OmnilockHttpClientResponseDto {
  lockId?: number;
}
