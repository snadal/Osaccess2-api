import { IsArray, IsOptional, IsString } from 'class-validator';

export class PutOmnilockLockTransferDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  user: string;

  @IsArray()
  IDs: number[];
}

export interface PutOmnilockLockTransferResponseDto {
  // Éxito (formato Omnilock clásico)
  data?: {
    errcode?: number; // 0 en éxito
    errmsg?: string;
    description?: string;
  };

  // Error response format 2 (simple error object)
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };

  // Error alternativo (a veces llega plano)
  errcode?: number;
  errmsg?: string;
  description?: string;
}
