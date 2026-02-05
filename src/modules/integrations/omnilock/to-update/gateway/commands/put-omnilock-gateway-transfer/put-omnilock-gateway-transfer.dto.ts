import { IsArray, IsOptional, IsString } from 'class-validator';

export class PutOmnilockGatewayTransferDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  user: string;

  @IsArray()
  @IsString({ each: true })
  IDs: string[];
}
