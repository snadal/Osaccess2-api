import { IsEmail, IsString } from 'class-validator';

export class PostLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

