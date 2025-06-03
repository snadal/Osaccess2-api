import { IsOptional, IsString } from 'class-validator';

export class GetOmnilockGatewayInitializedDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional()
  @IsString()
  MAC: string;
}
