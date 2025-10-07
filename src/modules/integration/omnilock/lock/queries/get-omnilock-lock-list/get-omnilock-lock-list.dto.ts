import { IsString, IsOptional } from 'class-validator';

// If no parameter is provided, the Omnilock manager obtains the credentials from the database.

export class GetOmnilockLockListDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  firstPage?: string;

  @IsOptional()
  @IsString()
  itemsPerPage?: string;
}

export interface OmnilockLockListResponseDto {
  // Success response
  total?: number;
  pages?: number;
  pageNo?: number;
  pageSize?: number;
  list?: Array<{
    lockId: number;
    date: number | null;
    featureValue: string;
    electricQuantity: number;
    lockAlias: string;
    lockData: string;
    hasGateway: number;
    wirelessKeypadFeatureValue: string;
    noKeyPwd: string | null;
    lockMac: string;
    lockName: string;
    timezoneRawOffset: number | null;
  }>;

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
    "total": 4,
    "pages": 1,
    "pageNo": 1,
    "pageSize": 20,
    "list": [
        {
            "lockId": 8258477,
            "date": 1758005791252000,
            "featureValue": "C2744654CFDF3",
            "electricQuantity": 93,
            "lockAlias": "0301",
            "lockData": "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",
            "hasGateway": 1,
            "wirelessKeypadFeatureValue": "0",
            "noKeyPwd": "7123482",
            "lockMac": "5F:63:8A:2E:63:21",
            "lockName": "OS_SLIMC_21632e",
            "timezoneRawOffset": 7200000
        },
        {
            "lockId": 8261905,
            "date": 1748345484705000,
            "featureValue": "C2744654CFDF3",
            "electricQuantity": 88,
            "lockAlias": "Entrance 1",
            "lockData": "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",
            "hasGateway": 1,
            "wirelessKeypadFeatureValue": "0",
            "noKeyPwd": "3239322",
            "lockMac": "D1:32:A6:34:BD:4F",
            "lockName": "OS_SLIMC_4fbd34",
            "timezoneRawOffset": 7200000
        },
        {
            "lockId": 8261920,
            "date": null,
            "featureValue": "C2744654CFDF3",
            "electricQuantity": 0,
            "lockAlias": "Entrance 1",
            "lockData": "8VzOOotWTPbmvPbmmzZqN4w8ihNRffjdsYgxAIyXODb9MiI4EpAN+wO1f4Bm2wKEwhax/CdThalRVprzbhbGL+zjo7VM0lfNOzUezhfTXF6M8ETld8pPoXjVqV3qO7Nf3VvfARwpKsbRIlZUYDCUlM8FKMg3DvSoqFTsNmYm6j1iNchbzvTKsHHn0RrBbYVDgnQZ2+pU2aQwPZDNVLnyqXyFDkUXEefP7Nj2aMBPat/7uB9UQpd71QTqdxgP1coL7jSWxV3j7VidrmxRrI2bGdb9aJ+gsZg2vfT6LYhHPr2lTakeplqiaPIECOSmnYRz2obgVvUx8gR62BgiB6nlotQ8uDSxdabfNsM+zODGTIt/FGVM7AaPlM6j3vuKQa9mbwmkkGVqndQKYZAcMlid6R2SSS3Uq53jAR+2MWOXAre/9RlwOVZJtEoje/hRMUSKn9KYmB1if8EG/ven6M61WRV/nNISC0ukSDPa5wuki79wSXhgHcvK2vVU2clJvuTwkHVgCSE6niH7SZotDTzBu3vBHUj3m9MIiDZEdruJ5vFzD27WOlqIKO81JakhsXj8Xu0KiguuTSLm3WNl9snk/9ZVwajysQrhD9GtdCTvgEv9IE6PTfXyY+UNp3an9g4HC3QYQQJZAvHJsTdRndAWRbzHUdeojGU8mWaSaLjKIXiqQlzXc23tLj26xEOJ+o8BKSdkyKHkZZjUFK+GWyUHHjac1CxVew==",
            "hasGateway": 1,
            "wirelessKeypadFeatureValue": "0",
            "noKeyPwd": null,
            "lockMac": "36:9C:D4:2C:55:7B",
            "lockName": "OS_SLIMC_7b552c",
            "timezoneRawOffset": null
        },
        {
            "lockId": 8261916,
            "date": 1755010109927,
            "featureValue": "C2744654CFDF3",
            "electricQuantity": 100,
            "lockAlias": "Test",
            "lockData": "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",
            "hasGateway": 0,
            "wirelessKeypadFeatureValue": "0",
            "noKeyPwd": "1099212",
            "lockMac": "07:38:FF:FA:A1:2E",
            "lockName": "OS_SLIMC_2ea1fa",
            "timezoneRawOffset": -10800000
        }
    ]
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
