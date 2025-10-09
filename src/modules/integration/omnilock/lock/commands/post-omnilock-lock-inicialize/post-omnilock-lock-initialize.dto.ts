import { IsOptional, IsString } from 'class-validator';

export class PostOmnilockLockInitializeDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  data: string;

  @IsString()
  alias: string;
}

export interface OmnilockLockInitializeResponseDto {
  // Success response
  lockId?: number;
  keyId?: number;

  // Error response format 1 (simple error object)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error response format 2 (errcode/errmsg)
  errcode?: number;
  errmsg?: string;
  description?: string;
}

// Sample success response
/*
{
    "lockId": 8261908,
    "keyId": 9732129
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
