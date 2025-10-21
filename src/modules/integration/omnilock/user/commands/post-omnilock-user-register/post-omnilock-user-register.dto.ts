import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PostOmnilockUserRegisterDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export interface OmnilockUserRegisterResponseDto {
  // Success fields (observados en distintas respuestas)
  username?: string;

  // Error response format 1 (simple error object)
  error?: {
    statusCode?: number;
    message?: string;
    name?: string;
    code?: string;
  };

  // Error response format 2 (errcode/errmsg)
  errcode?: number;
  errmsg?: string;
  description?: string;

  // Permitir campos adicionales sin tipar estrictamente
  [key: string]: any;
}
