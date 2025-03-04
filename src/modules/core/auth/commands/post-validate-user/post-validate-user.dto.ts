import { IsString } from 'class-validator';

export class PostValidateUserDto {
  @IsString()
  email: string;

  @IsString()
  password: string;
}
