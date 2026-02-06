import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class OmnilockSendKeyDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  ID: number;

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

export interface OmnilockSendKeyResponseDto {
  keyId?: number;
}
