import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockLockDateDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  ID: string;
}

export interface OmnilockLockDateResponseDto {
  // Success response
  date?: number;

  // Error response format 1 (errcode/errmsg)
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
  "date": 1759838331000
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
