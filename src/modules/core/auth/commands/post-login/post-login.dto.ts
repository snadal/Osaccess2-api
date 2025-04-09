import { IsString } from 'class-validator';

export class PostLoginDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}

export class PostLoginPayloadDto {
  sub: number;
  name: string;
  email: string;
  role: string;
}
