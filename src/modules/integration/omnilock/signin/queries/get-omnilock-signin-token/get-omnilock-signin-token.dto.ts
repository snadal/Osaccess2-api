import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class GetOmnilockSigninTokenDto {
  @IsOptional()
  @IsString()
  omnilockServiceUrl?: string;

  @IsString()
  @IsNotEmpty()
  clientId: string;

  @IsString()
  @IsNotEmpty()
  clientSecret: string;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
