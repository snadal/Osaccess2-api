import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockListGatewaysDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  firstPage?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

export interface OmnilockListGatewaysResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    gatewayMac?: string;
    gatewayName?: string;
    isOnline?: boolean;
    gatewayVersion?: number;
    gatewayId?: number;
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
          "gatewayMac": "A9:C1:43:1B:BB:0B",
          "gatewayName": "Main",
          "isOnline": true,
          "gatewayVersion": 2,
          "gatewayId": 780762
      },
      {
          "gatewayMac": "95:5F:AA:96:E0:D6",
          "gatewayName": "Home",
          "isOnline": false,
          "gatewayVersion": 2,
          "gatewayId": 780797
      }
  ]
}
*/
