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
  data?: Array<{
    gatewayId?: number;
    gatewayName?: string;
    gatewayMac?: string;
    gatewayIp?: string;
    gatewayStatus?: number;
    lockId?: number;
    lockName?: string;
    lockMac?: string;
    connectionStatus?: number;
    lastSeen?: string;
    batteryLevel?: number;
    signalStrength?: number;
    firmwareVersion?: string;
    hardwareVersion?: string;
    createdAt?: string;
    updatedAt?: string;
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