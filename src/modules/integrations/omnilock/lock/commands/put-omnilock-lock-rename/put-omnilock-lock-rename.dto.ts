import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PutOmnilockLockRenameDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsNotEmpty()
  @IsString()
  ID: string;

  @IsNotEmpty()
  @IsString()
  name: string;
}
