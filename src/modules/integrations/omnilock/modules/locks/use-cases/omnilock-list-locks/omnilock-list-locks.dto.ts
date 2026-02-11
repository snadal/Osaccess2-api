import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListLocksDto {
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

export interface OmnilockListLocksResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    lockId?: number;
    date?: number;
    featureValue?: string;
    electricQuantity?: number;
    lockAlias?: string;
    lockData?: string;
    hasGateway?: number;
    wirelessKeypadFeatureValue?: string;
    noKeyPwd?: string;
    lockMac?: string;
    lockName?: string;
    timezoneRawOffset?: number;
  }>;
}

// Success response example:
/*
{
  "total": 2,
  "pages": 1,
  "pageNo": 1,
  "pageSize": 20,
  "list": [
      {
          "lockId": 8278890,
          "date": 1769709160600000,
          "featureValue": "C2744654CFDF3",
          "electricQuantity": 100,
          "lockAlias": "999",
          "lockData": "ft9C+rfJqiUGn9eI/N+iB2u0UidaQJSjsgXgJXL+4S+xXMH... (truncated)",
          "hasGateway": 1,
          "wirelessKeypadFeatureValue": "0",
          "noKeyPwd": "1523657",
          "lockMac": "C1:ED:E7:27:D1:70",
          "lockName": "OS_SLIMC_70d127",
          "timezoneRawOffset": 3600000
      },
      {
          "lockId": 8278629,
          "date": 1765440814284000,
          "featureValue": "C2744654CFDF3",
          "electricQuantity": 70,
          "lockAlias": "room 1 (id: 1) - Default (id: 1) - Entrance 1 (id: 1)",
          "lockData": "51moFqHuiDqmWJLq7kcwLS96+frnlIzYDV8V8ooT6EqxMpk6... (truncated)",
          "hasGateway": 1,
          "wirelessKeypadFeatureValue": "0",
          "noKeyPwd": "3685167",
          "lockMac": "5F:63:8A:2E:63:21",
          "lockName": "OS_SLIMC_21632e",
          "timezoneRawOffset": 3600000
      }
  ]>
}
*/
