import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * DTO for obtaining Omnilock authentication token
 */
export class GetOmnilockSigninTokenDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @ApiProperty({
    description: 'Omnilock client ID',
  })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({
    description: 'Omnilock client secret',
  })
  @IsString()
  @IsNotEmpty()
  clientSecret: string;

  @ApiProperty({
    description: 'Username for authentication',
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    description: 'Password for authentication',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export interface OmnilockSigninTokenResponseDto {
  // Success response
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;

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
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIxMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    "token_type": "bearer",
    "expires_in": 3600,
    "scope": "all"
}
*/

// Sample error response
/*
{ 
    "error": {
        "statusCode": 401,
        "message": "Unauthorized",
        "name": "InvalidCredentialsError",
        "code": "invalid_grant"
    }
}
*/
