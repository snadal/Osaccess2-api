import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListGatewayLocksDto {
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
    description: 'Gateway ID',
    example: 780762,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  gateway?: number;

  @ApiPropertyOptional({
    description: 'First page number',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  firstPage?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

export interface OmnilockListGatewayLocksResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    lockId?: number;
    lockAlias?: string;
    rssi?: number;
    lockMac?: string;
    lockName?: string;
  }>;
}

// Success response example:
/*
{
  "total": 2,
  "pages": 1,
  "pageNo": 1,
  "pageSize": 2,
  "list": [
      {
          "lockId": 8278629,
          "lockAlias": "room 1 (id: 1) - Default (id: 1) - Entrance 1 (id: 1)",
          "rssi": -59,
          "lockMac": "5F:63:8A:2E:63:21",
          "lockName": "OS_SLIMC_21632e"
      },
      {
          "lockId": 8278890,
          "lockAlias": "room 2 (id: 2) - Default (id: 1) - Entrance 2 (id: 2)",
          "rssi": -72,
          "lockMac": "C1:ED:E7:27:D1:70",
          "lockName": "OS_SLIMC_70d127"
      }
  ]
}
*/
