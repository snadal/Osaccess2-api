import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockGatewayListByLockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  ID: string;
}

export interface GetOmnilockGatewayListByLockResponseDto {
  // Success response - Array of gateways
  data?: {
    list?: {
      rssi?: number;
      gatewayMac?: string;
      gatewayId?: number;
    }[];
  };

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
