import { IsOptional, IsString } from 'class-validator';

export class PutOmnilockGatewayRenameDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  gatewayId: string;

  @IsString()
  newName: string;
}
