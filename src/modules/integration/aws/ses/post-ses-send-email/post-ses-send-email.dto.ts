import { IsString } from 'class-validator';

export class PostSESSendEmailDto {
  @IsString()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  content: string;
}
