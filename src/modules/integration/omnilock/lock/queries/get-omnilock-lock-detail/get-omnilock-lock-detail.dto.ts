import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockLockDetailDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  ID: string;
}

export interface OmnilockLockDetailResponseDto {
  // Success response
  specialValue?: number;
  date?: string | null;
  lockAlias?: string;
  lockSound?: number;
  modelNum?: string | null;
  noKeyPwd?: string | null;
  lockMac?: string;
  privacyLock?: number;
  timezoneRawOffset?: number | null;
  lockId?: number;
  featureValue?: string;
  electricQuantity?: number;
  adminPwd?: string | null;
  hardwareRevision?: string | null;
  autoLockTime?: number;
  lockVersion?: {
    showAdminKbpwdFlag?: boolean;
    groupId?: number;
    protocolVersion?: number;
    protocolType?: number;
    orgId?: number;
    logoUrl?: string;
    scene?: number;
  };
  lockKey?: string | null;
  lockName?: string;
  resetButton?: number;
  firmwareRevision?: string | null;
  tamperAlert?: number;

  // Error response format 1
  errcode?: number;
  errmsg?: string;
  description?: string;

  // Error response format 2 (simple error object)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };
}

// Sample success response
/*
{
    "specialValue": 1699544563,
    "date": 1758005791252000,
    "lockAlias": "0301",
    "lockSound": 1,
    "modelNum": "SN9324-R-1500CARD_PV53",
    "noKeyPwd": "7123482",
    "lockMac": "5F:63:8A:2E:63:21",
    "privacyLock": 0,
    "timezoneRawOffset": 7200000,
    "lockId": 8258477,
    "featureValue": "C2744654CFDF3",
    "electricQuantity": 93,
    "adminPwd": "MTAxLDEwMSw5NywxMDIsMTAyLDEwOCwxMDEsMTAxLDk2LDk2LDQz",
    "hardwareRevision": "1.4.1",
    "autoLockTime": 5,
    "lockVersion": {
        "groupId": "11",
        "protocolVersion": "3",
        "protocolType": "5",
        "orgId": "3",
        "scene": "2"
    },
    "lockKey": "NTAsNTksNDksNDksNDgsNTIsNTAsNDksNTEsNDgsMTI0",
    "lockName": "OS_SLIMC_21632e",
    "resetButton": 0,
    "firmwareRevision": "6.4.31.240219",
    "tamperAlert": 0
}
*/

// Sample error response
/*
{
    "error": {
        "statusCode": 500,
        "message": "Internal Server Error"
    }
}
*/
// Sample error response format 2
/*
{
    "errcode": 10003,
    "errmsg": "invalid token",
    "description": "token does not exist"
}
*/
// Sample error response format 3
/*
{
    "error": {
        "statusCode": 401,
        "name": "Error",
        "message": "Invalid API credentials",
        "code": "INVALID_API_CREDENTIALS"
    }
}
*/
