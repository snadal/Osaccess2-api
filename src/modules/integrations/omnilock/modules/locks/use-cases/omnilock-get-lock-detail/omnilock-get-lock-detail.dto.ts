import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockGetLockDetailDto {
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

export interface OmnilockGetLockDetailResponseDto
  extends OmnilockHttpClientResponseDto {
  specialValue?: number;
  date?: number;
  lockAlias?: string;
  lockSound?: number;
  modelNum?: string;
  noKeyPwd?: string;
  lockMac?: string;
  privacyLock?: number;
  passageMode?: number;
  timezoneRawOffset?: number;
  lockId?: number;
  featureValue?: string;
  electricQuantity?: number;
  adminPwd?: string;
  hardwareRevision?: string;
  autoLockTime?: number;
  lockVersion?: {
    groupId?: string;
    protocolVersion?: string;
    protocolType?: string;
    orgId?: string;
    scene?: string;
  };
  lockKey?: string;
  lockName?: string;
  resetButton?: number;
  firmwareRevision?: string;
  tamperAlert?: number;
}

// Success response example:
/*
{
  "specialValue": 1699544563,
  "date": 1765440814284000,
  "lockAlias": "room 1 (id: 1) - Default (id: 1) - Entrance 1 (id: 1)",
  "lockSound": 1,
  "modelNum": "SN9324-R-1500CARD_PV53",
  "noKeyPwd": "3685167",
  "lockMac": "5F:63:8A:2E:63:21",
  "privacyLock": 0,
  "passageMode": 2,
  "timezoneRawOffset": 3600000,
  "lockId": 8278629,
  "featureValue": "C2744654CFDF3",
  "electricQuantity": 70,
  "adminPwd": "NTAsNTgsNTEsNTksNDksNDksNTksNTQsNDksNTQsMTI0",
  "hardwareRevision": "1.4.1",
  "autoLockTime": 5,
  "lockVersion": {
      "groupId": "11",
      "protocolVersion": "3",
      "protocolType": "5",
      "orgId": "3",
      "scene": "2"
  },
  "lockKey": "MTAxLDk2LDEwOSwxMDMsOTYsOTksOTksOTksMTA4LDEwMSw0Mw==",
  "lockName": "OS_SLIMC_21632e",
  "resetButton": 0,
  "firmwareRevision": "6.4.37.240419",
  "tamperAlert": 0
}
*/
