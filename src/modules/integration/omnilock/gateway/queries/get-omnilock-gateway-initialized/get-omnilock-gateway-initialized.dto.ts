import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockGatewayInitializedDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  MAC: string;
}

export interface GetOmnilockGatewayInitializedResponseDto {
  // Success response - Gateway initialization info
  data?: {
    gatewayId?: number;
    gatewayName?: string;
    gatewayMac?: string;
    gatewayIp?: string;
    gatewayStatus?: number;
    isInitialized?: boolean;
    initializationDate?: string;
    firmwareVersion?: string;
    hardwareVersion?: string;
    batteryLevel?: number;
    signalStrength?: number;
    lastSeen?: string;
    networkInfo?: {
      ssid?: string;
      ipAddress?: string;
      subnetMask?: string;
      gateway?: string;
      dns?: string;
    };
    lockConnections?: Array<{
      lockId?: number;
      lockName?: string;
      lockMac?: string;
      connectionStatus?: number;
      lastSync?: string;
    }>;
    createdAt?: string;
    updatedAt?: string;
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