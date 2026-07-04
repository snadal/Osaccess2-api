import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

import type { OmnilockGetKeyResponseDto } from '../omnilock-get-key/omnilock-get-key.dto';

export class OmnilockListKeysDto {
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
    description:
      'Omnilock user scope ID (upstream key/list lists keys for the user, not per lock)',
    example: 8278629,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;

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
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  itemsPerPage?: number;
}

/** Same shape as {@link OmnilockGetKeyResponseDto} items returned by upstream key/list. */
export type OmnilockKeyListItem = Partial<OmnilockGetKeyResponseDto> & {
  senderUsername?: string;
  status?: number;
};

export interface OmnilockListKeysResponseDto
  extends OmnilockHttpClientResponseDto {
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: OmnilockKeyListItem[];
}

// Success response example:
/*
{
  "total": 1,
  "pages": 1,
  "pageNo": 1,
  "pageSize": 20,
  "list": [
    {
      "keyId": 10278818,
      "keyName": "",
      "lockId": 8278629,
      "lockAlias": "room 1",
      "lockName": "OS_SLIMC_21632e",
      "lockMac": "5F:63:8A:2E:63:21",
      "startDate": 1769558400000,
      "endDate": 1772236800000,
      "userType": 110302,
      "keyRight": 0,
      "hasGateway": 1,
      "electricQuantity": 82,
      "senderUsername": "danielbarreto"
    }
  ]
}
*/
