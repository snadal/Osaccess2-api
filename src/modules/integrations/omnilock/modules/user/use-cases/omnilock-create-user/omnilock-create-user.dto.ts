import { IsOptional, IsString } from 'class-validator';

export class OmnilockCreateUserDto {
  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  password: string;
}

export interface OmnilockCreateUserResponseDto {
  username?: string;
}
