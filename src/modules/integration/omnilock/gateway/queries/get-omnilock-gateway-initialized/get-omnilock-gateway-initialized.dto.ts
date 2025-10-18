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
