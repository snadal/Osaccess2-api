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
