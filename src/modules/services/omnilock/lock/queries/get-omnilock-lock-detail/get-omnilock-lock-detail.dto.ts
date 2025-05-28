import { IsNumber, IsOptional, IsString } from 'class-validator';
export class GetOmnilockLockDetailDto {
  @IsOptional()
  @IsString()
  clientId: string;

  @IsOptional()
  @IsString()
  token: string;

  @IsOptional() 
  @IsString()
  ID: string;
}

