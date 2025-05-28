import { IsOptional, IsString } from 'class-validator';

export class PutOmnilockLockUnlockDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  ID: string;

  
}
