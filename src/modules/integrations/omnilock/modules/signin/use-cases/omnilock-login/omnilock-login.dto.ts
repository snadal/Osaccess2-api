import { IsOptional, IsString } from 'class-validator';

export class OmnilockLoginDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  clientSecret?: string;

  @IsString()
  username: string;

  @IsString()
  password: string;
}

export interface OmnilockLoginResponseDto {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };
}

// Example response
/*
{
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIxMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
    "token_type": "bearer",
    "expires_in": 3600,
    "scope": "all"
}
*/
