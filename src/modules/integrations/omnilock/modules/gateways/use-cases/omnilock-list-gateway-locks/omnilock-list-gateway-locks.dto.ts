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
    lockName?: string;
    lockMac?: string;
    isOnline?: boolean;
    lockVersion?: number;
    gatewayId?: number;
    gatewayName?: string;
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
          "lockId": 123456,
          "lockName": "Front Door",
          "lockMac": "A9:C1:43:1B:BB:0B",
          "isOnline": true,
          "lockVersion": 2,
          "gatewayId": 780762,
          "gatewayName": "Main"
      },
      {
          "lockId": 123457,
          "lockName": "Back Door",
          "lockMac": "95:5F:AA:96:E0:D6",
          "isOnline": false,
          "lockVersion": 2,
          "gatewayId": 780762,
          "gatewayName": "Main"
      }
  ]
}
*/
