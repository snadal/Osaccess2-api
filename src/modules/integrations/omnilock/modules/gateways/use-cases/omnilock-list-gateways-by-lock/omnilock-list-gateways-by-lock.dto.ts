import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListGatewaysByLockDto {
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

  @ApiPropertyOptional({
    description: 'Omnilock lock ID (TTLock lockId / externalId)',
    example: 8278629,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  lockId?: number;
}

export interface OmnilockGatewayByLockItem {
  gatewayMac?: string;
  gatewayName?: string;
  isOnline?: boolean;
  gatewayVersion?: number;
  gatewayId?: number;
  rssi?: number;
}

export interface OmnilockListGatewaysByLockResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: OmnilockGatewayByLockItem[];
}
