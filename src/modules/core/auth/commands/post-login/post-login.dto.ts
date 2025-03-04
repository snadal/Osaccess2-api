import { IsOptional, IsString } from 'class-validator';

export class PostLoginDto {
  @IsString()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  ip?: string;
}

export class PostLoginPayloadDto {
  sub: number;
  name: string;
  email: string;
  role: string;
}
