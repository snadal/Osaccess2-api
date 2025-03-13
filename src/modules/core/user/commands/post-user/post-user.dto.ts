import { IsString, IsEmail, IsEnum, IsOptional } from 'class-validator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

// Administrator, delegate, and auditor users must specify their name, email, and password.
// Guest users only need to specify the guest role.

export class PostUserDto {
  @IsOptional()
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role?: USER_ENTITY_ROLE_ENUM;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  password?: string;
}
