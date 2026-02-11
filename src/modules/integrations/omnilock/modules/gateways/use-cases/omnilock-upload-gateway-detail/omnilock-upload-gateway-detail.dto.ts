import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

import { OmnilockHttpClientResponseDto } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';

export class OmnilockUploadGatewayDetailDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  gateway: number;

  @IsString()
  modelNum: string;

  @IsString()
  hardwareRevision: string;

  @IsString()
  firmwareRevision: string;

  @IsString()
  networkName: string;
}

export type OmnilockUploadGatewayDetailResponseDto =
  OmnilockHttpClientResponseDto;

// Success response example:
