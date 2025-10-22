import { IsArray, IsOptional, IsString } from 'class-validator';

export class PutOmnilockLockTransferDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsString()
  user: string;

  @IsArray()
  IDs: number[];
}
