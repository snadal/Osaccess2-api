import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetKeyDto {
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
    description: 'Key ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  ID: number;
}

export interface OmnilockGetKeyResponseDto
  extends OmnilockHttpClientResponseDto {
  date: number;
  lockAlias: string;
  endDate: number;
  keyName: string;
  noKeyPwd: string;
  // NOTE: This is the keyId of the GUEST user. Used to delete the GUEST key.
  keyId: number;
  lockMac: string;
  timezoneRawOffset: number;
  lockId: number;
  featureValue: string;
  electricQuantity: number;
  lockData: string;
  hasGateway: number;
  lockVersion: {
    groupId: string;
    protocolVersion: string;
    protocolType: string;
    orgId: string;
    scene: string;
  };
  userType: number;
  lockName: string;
  startDate: number;
  remarks: string | null;
  keyRight: number; // NOTE: 110301: Owner, 110302: Guest
}

// Success response example:
/*
{
  "date": 1765440814284000,
  "lockAlias": "room 1 (id: 1) - Default (id: 1) - Entrance 1 (id: 1)",
  "endDate": 1772236800000,
  "keyName": "",
  "noKeyPwd": "3685167",
  "keyId": 10278818,
  "lockMac": "5F:63:8A:2E:63:21",
  "timezoneRawOffset": 3600000,
  "lockId": 8278629,
  "featureValue": "C2744654CFDF3",
  "electricQuantity": 82,
  "lockData": "51moFqHuiDqmWJLq7kcwLS96+frnlIzYDV8V8ooT6EqxMpk6... (truncated)",
  "hasGateway": 1,
  "lockVersion": {
      "groupId": "11",
      "protocolVersion": "3",
      "protocolType": "5",
      "orgId": "3",
      "scene": "2"
  },
  "userType": 110302,
  "lockName": "OS_SLIMC_21632e",
  "startDate": 1769558400000,
  "remarks": "",
  "keyRight": 0
}
*/
