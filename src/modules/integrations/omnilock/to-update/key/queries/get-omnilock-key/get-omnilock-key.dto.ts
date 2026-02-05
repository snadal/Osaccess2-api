import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class GetOmnilockKeyDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  ID: number;
}

export interface GetOmnilockKeyResponseDto {
  date?: number;
  lockAlias?: string;
  endDate?: number;
  keyName?: string;
  noKeyPwd?: string;
  keyId?: number;
  lockMac?: string;
  timezoneRawOffset?: number;
  lockId?: number;
  featureValue?: string;
  electricQuantity?: number;
  lockData?: string;
  hasGateway?: number;
  lockVersion?: {
    groupId?: string;
    protocolVersion?: string;
    protocolType?: string;
    orgId?: string;
    scene?: string;
  };
  userType?: number;
  lockName?: string;
  startDate?: number;
  remarks?: string;
  keyRight?: number;
}
