import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class PutOmnilockKeySendDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsNotEmpty()
  @IsNumber()
  ID: number;

  @IsNotEmpty()
  @IsString()
  user: string;

  @IsOptional()
  @IsString()
  keyName?: string;

  @IsOptional()
  @IsNumber()
  startDate?: number;

  @IsOptional()
  @IsNumber()
  endDate?: number;

  @IsOptional()
  @IsString()
  details?: string;

  @IsOptional()
  @IsBoolean()
  remote?: boolean;

  @IsOptional()
  @IsBoolean()
  keyRight?: boolean;

  @IsOptional()
  @IsNumber()
  keyType?: number;

  @IsOptional()
  @IsString()
  weekDays?: string;

  @IsOptional()
  @IsNumber()
  startDay?: number;

  @IsOptional()
  @IsNumber()
  endDay?: number;

  @IsOptional()
  @IsString()
  reference?: string;
}

export interface PutOmnilockKeySendResponseDto {
  // Success (classic Omnilock format)
  data?: {
    keyId?: number;
  };

  // Respuesta exitosa (formato plano)
  keyId?: number;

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
