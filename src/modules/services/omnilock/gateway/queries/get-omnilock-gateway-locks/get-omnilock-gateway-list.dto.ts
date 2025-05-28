import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockGatewayLockDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  gateway: string;
}
