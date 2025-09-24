import { IsString } from 'class-validator';

export class PostTenantSeedDto {
  @IsString()
  rootUserName: string;

  @IsString()
  rootUserEmail: string;

  @IsString()
  rootUserPassword: string;

  @IsString()
  adminUserName: string;

  @IsString()
  adminUserEmail: string;

  @IsString()
  adminUserPassword: string;
}
